import { createRequire } from 'node:module'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fixtureOrigin, routes, startFixture } from './fixture.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const output = resolve(process.argv[2] || 'V2-DOCUMENTATION/evidence/current')
const widths = (process.argv[3] || '375,768,1440').split(',').map(Number)
const results = []
const server = await startFixture()
let browser
try {
  browser = await chromium.launch({
    headless: true, channel: process.env.BROWSER_CHANNEL || 'msedge',
  })
  await mkdir(output, { recursive: true })
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: width < 768 ? 812 : 900 },
      reducedMotion: 'reduce', serviceWorkers: 'block',
    })
    const errors = []
    const denied = []
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === fixtureOrigin || ['data:', 'blob:'].includes(url.protocol)) return route.continue()
      denied.push(url.hostname)
      return route.abort()
    })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.name + ': ' + error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.status() + ' ' + new URL(response.url()).pathname)
    })
    for (const path of routes) {
      errors.length = 0
      denied.length = 0
      await page.goto(fixtureOrigin + path, { waitUntil: 'networkidle' })
      await page.locator('h1').first().waitFor({ timeout: 8000 })
      await page.evaluate(() => document.fonts.ready)
      const name = path.replace(/^\//, '').replaceAll('/', '-') || 'home'
      await page.screenshot({ path: resolve(output, name + '-' + width + '.jpg'), type: 'jpeg', quality: 68 })
      const layout = await page.evaluate(() => ({
        viewport: innerWidth, documentWidth: document.documentElement.scrollWidth,
        heading: document.querySelector('h1').innerText,
        mainLandmarks: document.querySelectorAll('main,[role=main]').length,
        navigationMs: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
      }))
      results.push({ path, width, ...layout, errors: [...errors], blockedExternalHosts: [...new Set(denied)] })
    }
    await context.close()
  }
  await writeFile(resolve(output, 'results.json'), JSON.stringify(results, null, 2) + '\n')
  console.log('Captured', results.length, 'route/size combinations.', results.filter(row => row.errors.length).length, 'with browser errors.')
} finally {
  if (browser) await browser.close()
  await server.close()
}
