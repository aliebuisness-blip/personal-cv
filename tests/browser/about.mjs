import assert from 'node:assert/strict'
import { browserSession } from './session.mjs'
import { fixtureOrigin } from './fixture.mjs'

await browserSession(async page => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto(fixtureOrigin + '/about')
    const main = page.getByRole('main')
    await main.getByRole('img', { name: 'Ali Abdullah' }).evaluate(img => img.decode())
    assert.deepEqual(await main.locator('ol h3').allTextContents(), ['Understand', 'Structure', 'Refine'])
    assert.equal(await main.locator('aside li').count(), 6)
    assert.equal(await main.locator('dl dt').count(), 4)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    for (const path of ['/work', '/contact']) {
      await main.locator('a[href="' + path + '"]').press('Enter')
      await page.waitForURL(fixtureOrigin + path)
      await page.goBack()
    }
  }
})
console.log('About passed portrait, focus areas, workflow, snapshot, navigation and layout checks.')
