import assert from 'node:assert/strict'
import { browserSession } from './session.mjs'
import { fixtureOrigin } from './fixture.mjs'

await browserSession(async page => {
  const main = page.getByRole('main')
  const service = main.locator('summary').filter({ hasText: 'Web development' })
  const endpoint = fixtureOrigin + '/rest/v1/services*'
  const url = fixtureOrigin + '/services'
  await page.setViewportSize({ width: 320, height: 800 })
  const response = page.waitForResponse(r => r.url().includes('/rest/v1/services'))
  await page.goto(url)
  const query = new URL((await response).url()).searchParams
  assert.equal(query.get('is_active'), 'eq.true')
  assert.match(query.get('order'), /^sort_order\.asc/)
  await service.waitFor()
  const summaries = await main.locator('summary').allTextContents()
  assert.ok(summaries.findIndex(s => s.includes('Web development')) < summaries.findIndex(s => s.includes('Interface design')))
  assert.equal(await main.getByText('Inactive fixture').count(), 0)
  const details = service.locator('..')
  if (await details.getAttribute('open') !== null) await service.press('Enter')
  await service.press('Enter')
  await details.getByText('Fixture web development description.', {exact:true}).waitFor()
  await service.press('Space')
  assert.equal(await details.getAttribute('open'), null)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  await main.locator('a[href="/contact"]').first().press('Enter')
  await page.waitForURL(fixtureOrigin + '/contact')
  await page.route(endpoint, route => route.fulfill({status:400, json:{message:'Fixture error'}}))
  await page.goto(url)
  const retry = main.getByRole('button', {name:'Try again'})
  await retry.waitFor()
  await page.unroute(endpoint)
  await retry.click()
  await service.waitFor()
  await page.route(endpoint, route => route.fulfill({json:[]}))
  await page.reload()
  await main.getByRole('status').filter({hasText: /no .*service/i}).waitFor()
  assert.equal(await service.count(), 0)
})
console.log('Services passed active-only ordering, disclosure keyboard behavior, mobile, inquiry, retry and empty checks.')
