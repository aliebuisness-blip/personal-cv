import assert from 'node:assert/strict'
import { browserSession } from './session.mjs'
import { fixtureOrigin, fixtureTables } from './fixture.mjs'

const archive = fixtureOrigin + '/work'
const projectsEndpoint = fixtureOrigin + '/rest/v1/projects*'
const [project] = fixtureTables.projects
project.version = '2.4 browser fixture'
const known = ['UI/UX', 'Branding', 'Website', 'Dashboard', 'App Design', 'Full Stack Dev']
for (const category of known) {
  fixtureTables.projects.push({ ...project, category, id: category, title: category + ' fixture' })
}
for (let index = 1; index <= 5; index++) {
  fixtureTables.projects.push({ ...project, id: 'rail-' + index, title: 'Rail fixture ' + index })
}
fixtureTables.projects.push({
  ...project, id: 'text-only', category: null, title: 'Text only', cover_image_url: null,
  gallery_images: null, github_url: '', live_url: 'invalid destination',
}, {
  ...project, id: 'one-image', title: 'One image', gallery_images: [project.cover_image_url],
})

async function swipeLeft(context, page, image) {
  const session = await context.newCDPSession(page)
  try {
    await image.scrollIntoViewIfNeeded()
    const bounds = await image.boundingBox()
    const y = Math.round(bounds.y + bounds.height / 2)
    const x = Math.round(bounds.x + bounds.width * .77)
    const end = Math.round(bounds.x + bounds.width * .23)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: end, y }] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } finally {
    await session.detach()
  }
}

await browserSession(async (page, context) => {
  page.setDefaultTimeout(7000)
  const main = page.getByRole('main')
  const card = title => main.getByRole('button', { name: 'View ' + title, exact: true })
  const dialog = page.getByRole('dialog')
  const previous = dialog.getByRole('button', { name: 'Previous image' })
  const next = dialog.getByRole('button', { name: 'Next image' })
  const first = dialog.getByText(/^1\s*\/\s*2$/)
  const second = dialog.getByText(/^2\s*\/\s*2$/)
  const filter = main.getByRole('combobox', { name: 'Filter by category' })
  const queries = []
  page.on('request', request => {
    const url = new URL(request.url())
    if (url.pathname === '/rest/v1/projects') queries.push(url.searchParams)
  })
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(archive)
  await card(project.title).waitFor()
  assert.ok(queries.length > 0)
  assert.ok(queries.every(params => params.get('is_published') === 'eq.true'))
  assert.equal(await card('Unpublished fixture').count(), 0)
  for (const category of [...known, 'Software', 'Web Development', 'Other']) {
    await main.getByRole('heading', { name: category, exact: true }).waitFor()
  }
  await filter.selectOption({ label: 'Software' })
  await card(project.title).waitFor()
  assert.equal(await card('Legacy project').count(), 0)
  await filter.selectOption({ label: 'Web Development' })
  await card('Legacy project').waitFor()
  assert.equal(await card(project.title).count(), 0)
  await filter.selectOption({ index: 0 })
  const nextProjects = main.getByRole('button', { name: 'Next Software projects' })
  const previousProjects = main.getByRole('button', { name: 'Previous Software projects' })
  assert.ok(await previousProjects.isDisabled())
  await nextProjects.click()
  await page.waitForFunction(() => !document.querySelector('[aria-label="Previous Software projects"]').disabled)
  await previousProjects.click()
  await card(project.title).press('ArrowRight')
  assert.ok(await card('Rail fixture 1').evaluate(node => node === document.activeElement))
  await page.keyboard.press('ArrowLeft')
  assert.ok(await card(project.title).evaluate(node => node === document.activeElement))
  await card(project.title).press('Enter')
  await dialog.getByRole('heading', { name: project.title }).waitFor()
  await first.waitFor()
  await dialog.getByText(project.version, { exact: true }).waitFor()
  assert.equal(await dialog.getByText('Release notes', { exact: true }).count(), 0)
  await dialog.getByRole('button', { name: 'Show image 2' }).click()
  await second.waitFor()
  await dialog.getByRole('button', { name: 'Show image 1' }).click()
  await first.waitFor()
  assert.equal(await dialog.getByRole('link').count(), 1)
  assert.equal(await dialog.getByRole('link').getAttribute('href'), project.live_url)
  await next.click()
  await second.waitFor()
  await page.keyboard.press('ArrowLeft')
  await first.waitFor()
  await previous.click()
  await second.waitFor()
  await page.keyboard.press('ArrowRight')
  await first.waitFor()
  await swipeLeft(context, page, dialog.getByRole('img').first())
  await second.waitFor()
  for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab']) {
    await page.keyboard.press(key)
    assert.ok(await dialog.evaluate(node => node.contains(document.activeElement)))
  }
  await dialog.getByRole('button', { name: 'Close dialog' }).focus()
  if (!process.env.PRESERVE_CHECKPOINT_EVIDENCE) await page.screenshot({ path: 'V2-DOCUMENTATION/evidence/work-gallery-320.jpg', quality: 80 })
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.ok(await card(project.title).evaluate(node => node === document.activeElement))
  await card('Text only').click()
  await dialog.getByText(project.full_description, { exact: true }).waitFor()
  assert.equal(await dialog.locator('img, a[href]').count(), 0)
  assert.equal(await next.count(), 0)
  await dialog.getByRole('button', { name: 'Close dialog' }).press('Enter')
  await card('One image').click()
  await dialog.getByRole('img').first().waitFor()
  assert.equal(await next.count(), 0)
  await page.keyboard.press('Escape')

  await card(project.title).click()
  await page.waitForURL(url => url.searchParams.get('project') === project.id)
  await page.reload()
  await dialog.getByRole('heading', { name: project.title }).waitFor()
  await page.goBack()
  await dialog.waitFor({ state: 'hidden' })
  await page.goForward()
  await dialog.getByRole('heading', { name: project.title }).waitFor()
  await page.goto(archive + '?project=draft')
  await card(project.title).waitFor()
  assert.equal(await dialog.count(), 0)
  await page.goto(archive)
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await card(project.title).waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  }
  if (!process.env.PRESERVE_CHECKPOINT_EVIDENCE) await page.screenshot({ path: 'V2-DOCUMENTATION/evidence/work-1440.jpg', quality: 80 })
  await page.route(projectsEndpoint, route => route.fulfill({ status: 400, json: { message: 'Fixture failure' } }))
  await page.reload()
  const retry = main.getByRole('button', { name: 'Try again' })
  await retry.waitFor()
  await page.unroute(projectsEndpoint)
  await retry.press('Enter')
  await card(project.title).waitFor()
  await page.route(projectsEndpoint, route => route.fulfill({ json: [] }))
  await page.reload()
  await main.getByRole('status').filter({ hasText: /no|published|empty/i }).waitFor()
  assert.equal(await card(project.title).count(), 0)
})
console.log('Work archive passed category, published-read, filter, links, keyboard, touch, focus, history, state and viewport checks.')
