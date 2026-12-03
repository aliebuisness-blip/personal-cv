import assert from 'node:assert/strict'
import { fixtureOrigin, fixtureTables } from './fixture.mjs'
import { browserSession } from './session.mjs'

const rest = table => fixtureOrigin + '/rest/v1/' + table + '*'
const success = rows => ({ json: rows, status: 200 })
const fail = { json: { message: 'Isolated test error' }, status: 400 }
const jpg = width => 'V2-DOCUMENTATION/evidence/home-' + width + '.jpg'

await browserSession(async page => {
  page.setDefaultTimeout(6000)
  const main = page.getByRole('main')
  const project = main.locator('a[href*="project="]').first()
  const service = main.getByText('Fixture web development description.', { exact: true })
  const cv = main.getByRole('link', { name: /\bCV\b/i }).first()
  const heading = main.getByRole('heading', {level: 1})
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 800 : 900 })
    await page.goto(fixtureOrigin, { waitUntil: 'networkidle' })
    assert.match((await heading.innerText()).replace(/\s/g, ''), /aliabdullah/i)
    assert.equal(await cv.getAttribute('href'), fixtureOrigin + '/fixture-cv')
    const response = await page.request.get(await cv.getAttribute('href'))
    assert.equal(await response.text(), 'Local CV fixture')
    assert.match(await project.getAttribute('href'), /\/work\?project=00000000-0000-4000-8000-000000000001$/)
    assert.ok(await main.locator('a[href="/contact"]').first().isVisible())
    const body = await main.innerText()
    assert.doesNotMatch(body, /Unpublished fixture|Legacy project|Inactive fixture/)
    const services = main.getByText(/^(Web development|Interface design)$/)
    assert.deepEqual(await services.allTextContents(), ['Web development', 'Interface design'])
    await service.waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    if (!process.env.PRESERVE_CHECKPOINT_EVIDENCE) await page.screenshot({ path: jpg(width), type: 'jpeg', quality: 80 })
    await main.locator('a[href="/contact"]').first().press('Enter')
    await page.waitForURL(fixtureOrigin + '/contact')
  }

  // A pending project must leave profile, capabilities and their actions available.
  let release
  const gate = new Promise(resolve => { release = resolve })
  await page.route(rest('projects'), async route => { await gate; await route.fallback() })
  await page.goto(fixtureOrigin)
  await service.waitFor()
  await cv.waitFor()
  assert.ok(await main.getByRole('status').filter({hasText:/load/i}).first().isVisible())
  release()
  await project.waitFor()
  await page.unroute(rest('projects'))

  for (const table of Object.keys(fixtureTables)) {
    await page.route(rest(table), route => route.fulfill(fail))
    await page.reload({ waitUntil: 'networkidle' })
    const retry = main.getByRole('button', {name:/try again|retry/i})
    await retry.waitFor()
    if (table !== 'services') await service.waitFor()
    if (table !== 'projects') await project.waitFor()
    if (table !== 'profile_settings') await cv.waitFor()
    await page.unroute(rest(table))
    await retry.press('Enter')
    await retry.waitFor({ state:'hidden' })
    await service.waitFor()
    await project.waitFor()
    await cv.waitFor()
  }

  for (const table of Object.keys(fixtureTables)) {
    await page.route(rest(table), route => route.fulfill(success([])))
  }
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await project.count(), 0)
  assert.equal(await cv.count(), 0)
  assert.equal(await main.getByRole('button', { name:/retry|try again/i }).count(), 0)
  assert.ok((await heading.innerText()).trim())
  assert.ok(await main.locator('a[href="/contact"]').first().isVisible())
  await page.unroute(rest('profile_settings'))
  await page.route(rest('profile_settings'), route => route.fulfill(success([{
    full_name: 'Profile fixture', profile_image_url: 'data:text/plain,invalid', cv_url: 'invalid local URL',
    hero_description: 'Authored profile description',
  }])))
  await page.reload({ waitUntil: 'networkidle' })
  await main.getByText('Authored profile description', {exact:true}).waitFor()
  assert.equal(await cv.count(), 0)
  assert.equal(await main.locator('img[src^="data:text/plain"]').count(), 0)
})
console.log('Home checks passed for published featured work, services, profile, CV, keyboard CTA, missing and invalid data, independent loading and retries at 320 and 1440 px.')
