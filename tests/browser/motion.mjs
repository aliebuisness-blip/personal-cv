import assert from 'node:assert/strict'
import { browserSession } from './session.mjs'
import { fixtureOrigin } from './fixture.mjs'

await browserSession(async page => {
  await page.setViewportSize({width:1280,height:800})
  for (const preference of ['no-preference','reduce']) {
    await page.emulateMedia({reducedMotion:preference})
    await page.goto(fixtureOrigin + '/about')
    const link = page.locator('.masthead-contact')
    await link.hover({position:{x:12,y:12}})
    assert.equal(await link.locator('svg').evaluate(el => getComputedStyle(el).transform === 'none'), preference === 'reduce')
    await link.press('Enter')
    await page.waitForURL(fixtureOrigin + '/contact')
    const main = page.getByRole('main')
    await main.getByRole('heading',{level:1}).waitFor()
    await page.waitForFunction(() => document.activeElement === document.querySelector('main'), null, {timeout:5000})
    if (preference === 'reduce') assert.equal(await main.evaluate(el => el.getAnimations().length),0)
    await page.keyboard.press('End')
    await page.waitForFunction(() => scrollY > 0)
    await page.goBack()
    await page.waitForURL(fixtureOrigin + '/about')
    assert.equal(await page.evaluate(() => scrollX),0)
  }
})
console.log('Motion passed full/reduced preferences, pointer response, keyboard route focus, scrolling and history.')
