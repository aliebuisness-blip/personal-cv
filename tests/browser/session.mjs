import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { fixtureOrigin, startFixture } from './fixture.mjs'

const require = createRequire(import.meta.url)

export async function browserSession(run) {
  const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
  const server = await startFixture()
  let browser
  try {
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
    const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' })
    const errors = []
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === fixtureOrigin || ['blob:', 'data:'].includes(url.protocol)) return route.continue()
      errors.push('unexpected external request: ' + url.hostname)
      return route.abort()
    })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    await run(page, context)
    assert.deepEqual(errors, [], 'browser errors')
  } finally {
    if (browser) await browser.close()
    await server.close()
  }
}
