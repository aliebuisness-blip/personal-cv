import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { fixtureOrigin } from './fixture.mjs'
import { browserSession } from './session.mjs'

async function contrast(locator) {
  return locator.evaluate(element => {
    const rgb = color => color.match(/[\d.]+/g).map(Number)
    const luminance = channels => {
      const [r, g, b] = channels.map(c => {
        const s = c / 255
        return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4
      })
      return r * .2126 + g * .7152 + b * .0722
    }
    let ancestor = element
    let background = [255, 255, 255]
    while (ancestor) {
      const candidate = rgb(getComputedStyle(ancestor).backgroundColor)
      if (candidate.length === 3 || candidate[3] === 1) {
        background = candidate
        break
      }
      ancestor = ancestor.parentElement
    }
    const foreground = rgb(getComputedStyle(element).color)
    const levels = [luminance(background), luminance(foreground)].sort((a,b) => b-a)
    return Math.round(100 * (levels[0] + .05) / (levels[1] + .05)) / 100
  })
}

const widths = [320, 375, 390, 430, 768, 1024, 1440]
const results = []
await browserSession(async page => {
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 768 ? 812 : 900 })
    await page.goto(fixtureOrigin + '/tests/browser/foundations.html')
    const heading = page.getByRole('heading', { name: 'Foundation fixture' })
    await heading.waitFor()
    const field = page.getByLabel('Project title')
    await field.fill('Loopback')
    assert.equal(await field.inputValue(), 'Loopback')
    const link = page.getByRole('link', { name: 'Contact', exact: true })
    assert.equal(await link.getAttribute('href'), '/contact')
    const textContrast = await contrast(heading)
    const buttonContrast = await contrast(link)
    assert.ok(textContrast >= 4.5 && buttonContrast >= 4.5, 'fixture text contrast')
    const trigger = page.getByRole('button', { name: 'Open details' })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Fixture details' })
    await dialog.waitFor()
    for (let n = 0; n < 4; n++) {
      await page.keyboard.press('Tab')
      assert.ok(await dialog.evaluate(node => node.contains(document.activeElement)))
    }
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.ok(await trigger.evaluate(node => node === document.activeElement), 'restore opener focus')
    await page.getByRole('button', {name: 'View Project fixture'}).press('Enter')
    await dialog.getByRole('button', {name: 'Done'}).click()
    for (const message of ['Loading fixture', 'Cannot load fixture', 'No fixture results']) {
      assert.ok(await page.getByRole('status').filter({hasText: message}).isVisible())
    }
    await page.getByRole('button', { name: /retry|try again/i }).click()
    assert.equal(await page.getByLabel('Retries').textContent(), '1')
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)

    await page.goto(fixtureOrigin + '/about', { waitUntil: 'networkidle' })
    await page.keyboard.press('Tab')
    assert.match(await page.locator(':focus').innerText(), /skip/i)
    assert.ok(await page.locator(':focus').evaluate(node => node.getBoundingClientRect().top >= 0))
    await page.keyboard.press('Enter')
    assert.ok(await page.locator(':focus').evaluate(node => node.matches('main#main-content')))
    const menu = page.locator('header button[aria-expanded]').first()
    const compact = await menu.isVisible()
    if (compact) {
      await menu.focus()
      await page.keyboard.press('Enter')
      assert.equal(await menu.getAttribute('aria-expanded'), 'true')
      await page.keyboard.press('Escape')
      assert.equal(await menu.getAttribute('aria-expanded'), 'false')
      await menu.press('Enter')
    }
    const work = page.locator('header').getByRole('link', { name: 'Work', exact: true })
    await work.press('Enter')
    await page.waitForURL(fixtureOrigin + '/work')
    await page.waitForLoadState('networkidle')
    await page.getByText('Fixture project', { exact: true }).first().waitFor()
    if (compact) assert.equal(await menu.getAttribute('aria-expanded'), 'false')
    assert.ok(await page.getByRole('contentinfo').isVisible(), 'shared footer exists')
    results.push({ width, compactNavigation: compact, headingContrast: textContrast, linkContrast: buttonContrast })
  }
})
if (!process.env.PRESERVE_CHECKPOINT_EVIDENCE) await writeFile('V2-DOCUMENTATION/evidence/foundations.json', JSON.stringify(results, null, 2) + '\n')
console.log('Foundation and navigation checks passed at', widths.join(', '), 'CSS pixels.')
