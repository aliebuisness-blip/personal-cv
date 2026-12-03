import assert from 'node:assert/strict'
import { browserSession } from './session.mjs'
import { fixtureOrigin, fixtureTables } from './fixture.mjs'

await browserSession(async (page, context) => {
  const main = page.getByRole('main')
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto(fixtureOrigin + '/contact')
  const email = fixtureTables.profile_settings[0].email
  await main.getByRole('link', {name: email}).waitFor()
  assert.equal(await main.getByRole('link', {name: email}).getAttribute('href'), 'mailto:' + email)
  assert.equal(await main.getByRole('link', {name:'WhatsApp', exact:true}).getAttribute('href'), 'https://wa.me/12025550123')
  const icons = await main.locator('.contact-icons a').evaluateAll(links => links.map(a => a.getBoundingClientRect().toJSON()))
  assert.equal(icons.length, 4)
  for (const [index, a] of icons.entries()) {
    assert.ok(a.left >= 0 && a.right <= 320)
    for (const b of icons.slice(index+1)) assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)
  }
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: fixtureOrigin })
  const copy = main.getByRole('button', {name:'Copy email'})
  await copy.click()
  await main.getByText('Email address copied.').waitFor()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), email)
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value: undefined}))
  await copy.press('Enter')
  await main.getByText(/use your device/i).waitFor()
  assert.equal(await page.evaluate(() => String(window.getSelection())), email)
  const endpoint = fixtureOrigin + '/rest/v1/profile_settings*'
  await page.route(endpoint, route => route.fulfill({status:400, json:{message:'Fixture failure'}}))
  await page.reload()
  const retry = main.getByRole('button', {name:'Try again'})
  await retry.waitFor()
  await page.unroute(endpoint)
  await page.route(endpoint, route => route.fulfill({json:[{email:'bad', whatsapp:'broken', x_url:'javascript:void(0)'}]}))
  await retry.click()
  await main.getByText('No contact channels are listed.').waitFor()
  assert.equal(await main.getByRole('link').count(), 0)
})
console.log('Contact passed link, overlap, clipboard success/fallback, retry and invalid profile checks.')
