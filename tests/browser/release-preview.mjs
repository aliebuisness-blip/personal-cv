import assert from 'node:assert/strict'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { gzipSync } from 'node:zlib'
import { preview } from 'vite'
import { fixtureOrigin, routes } from './fixture.mjs'
import { origin, robotsFor, routeMeta } from '../../src/lib/routeMeta.js'

const require = createRequire(import.meta.url)
const {chromium} = require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const assets = await readdir('dist/assets')
let anonKeys = 0
const sizes = new Map()
for (const name of assets.filter(file => file.endsWith('.js'))) {
  const bytes = await readFile('dist/assets/' + name)
  const code = bytes.toString()
  assert.ok(!/sb_secret_[a-z\d_-]{12,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i.test(code),'Privileged credential signature in build')
  for (const [,payload] of code.matchAll(/eyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)) {
    const claim = JSON.parse(Buffer.from(payload,'base64url').toString())
    assert.equal(claim.role === 'anon',true,'Unexpected embedded JWT role')
    anonKeys++
  }
  if (/sb_publishable_[\w-]+/.test(code)) anonKeys++
  sizes.set('/assets/'+name,{bytes:bytes.length,gzip:gzipSync(bytes).length})
}
assert.ok(anonKeys > 0,'Expected public client configuration in release build')
const sitemap = await readFile('dist/sitemap.xml','utf8')
assert.ok(!sitemap.includes('/admin'))
assert.ok((await readFile('dist/robots.txt','utf8')).includes('Disallow: /admin/'))
const port = Number(new URL(fixtureOrigin).port)
const server = await preview({preview:{port,strictPort:true,host:'127.0.0.1'},logLevel:'error'})
let browser
const results = []
try {
  browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'})
  for (const path of routes) {
    const context = await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'})
    const unexpected = []
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === fixtureOrigin) return route.continue()
      if (route.request().method() === 'GET' && /^\/rest\/v1\/(projects|services|profile_settings)$/.test(url.pathname))
        return route.fulfill({json:[]})
      unexpected.push('unexpected external resource')
      return route.abort()
    })
    const page = await context.newPage()
    page.on('pageerror', () => unexpected.push('uncaught client error'))
    const [title,description] = routeMeta[path]
    const response = await page.goto(fixtureOrigin+path)
    const html = await response.text()
    assert.equal(response.status(),200)
    assert.ok(html.includes('<title>'+title+'</title>'),path+' static title')
    assert.ok(html.includes('href="'+origin+path+'"'),path+' static canonical')
    assert.ok(html.includes('name="robots" content="'+robotsFor(path)+'"'),path+' static robots')
    if (!path.startsWith('/admin')) assert.ok(sitemap.includes('<loc>'+origin+path+'</loc>'))
    await page.reload({waitUntil:'networkidle'})
    await page.locator('main h1').waitFor()
    assert.equal(await page.title(),title)
    assert.equal(await page.locator('meta[name="description"]').getAttribute('content'),description)
    const loaded = await page.evaluate(() => performance.getEntriesByType('resource').map(r => new URL(r.name).pathname))
    const scripts = [...new Set(loaded)].map(name => sizes.get(name)).filter(Boolean)
    const [bytes,gzip] = ['bytes','gzip'].map(key => scripts.reduce((n,s) => n+s[key],0))
    const next = path === '/about' ? '/work' : '/about'
    await page.getByRole('navigation').locator('a[href="'+next+'"]').click()
    await page.waitForFunction(expected => document.title === expected,routeMeta[next][0])
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),origin+next)
    assert.deepEqual(unexpected,[],path)
    results.push({path,bytes,gzip,staticHead:true,refresh:true,clientNavigation:true})
    await context.close()
  }
} finally {
  await browser?.close()
  await new Promise((resolve,reject) => server.httpServer.close(error => error ? reject(error) : resolve()))
}
await writeFile('V2-DOCUMENTATION/evidence/release-preview.json',JSON.stringify(results,null,2)+'\n')
console.log('Six release routes passed static metadata, direct reload, client navigation, public bundle credential checks and local preview. Cold JavaScript totals:',results)
