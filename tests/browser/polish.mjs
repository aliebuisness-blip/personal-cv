import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { browserSession } from './session.mjs'
import { fixtureOrigin, fixtureTables } from './fixture.mjs'

const evidence = 'V2-DOCUMENTATION/evidence/phase-16'
const widths = [320,390,768,1440,1920]
const project = fixtureTables.projects[0]
const galleryUrl = fixtureOrigin + '/src/pages/MyPic.jpeg?intent=0'
const covers = Array.from({length:14}, (_,i) => project.cover_image_url + '?cover=' + i)
fixtureTables.projects = covers.map((cover,i) => ({...project,id:String(i),title:'Project '+(i+1),
  cover_image_url:cover, gallery_images:[cover, i ? galleryUrl + i : galleryUrl]}))
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
const metrics = []

await browserSession(async (page, context) => {
  page.setDefaultTimeout(6000)
  const cards = page.locator('.work-strip .ui-project')
  const first = cards.first()
  const frame = first.locator('.project-media')
  const gallery = page.getByRole('dialog')
  const requests = new Map()
  page.on('request', req => {
    if (req.resourceType() === 'image') requests.set(req.url(),(requests.get(req.url()) || 0)+1)
  })
  async function state(card) {
    return card.evaluate(el => {
      const style = getComputedStyle(el)
      const matrix = node => new DOMMatrix(getComputedStyle(node).transform)
      const box = el.getBoundingClientRect()
      const strip = el.parentElement.getBoundingClientRect()
      const arrow = matrix(el.querySelector('.ui-project-title svg'))
      return {border:style.borderTopColor, borderWidth:style.borderLeftWidth, y:matrix(el).m42,
        arrowX:arrow.m41, arrowY:arrow.m42, zoom:matrix(el.querySelector('img')).a, shadow:style.boxShadow,
        topSpace:box.top-strip.top, bottomSpace:strip.bottom-box.bottom, leftSpace:box.left-strip.left,
        x:box.x, width:box.width, height:box.height}
    })
  }
  async function hasFocusStyle() {
    await page.waitForFunction(() => document.querySelector('.ui-project:focus-visible') &&
      getComputedStyle(document.querySelector('.ui-project:focus-visible')).borderTopColor === 'rgb(255, 120, 53)')
  }
  const cdp = await context.newCDPSession(page)
  for (const width of widths) {
    await page.setViewportSize({width,height:900})
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.goto(fixtureOrigin+'/work')
    await first.locator('[data-status="ready"]').waitFor()
    await page.mouse.move(0,0)
    const before = await state(first)
    const nextBox = await cards.nth(1).boundingBox()
    assert.equal(before.borderWidth,'1px')
    await first.hover()
    await delay(340)
    const hover = await state(first)
    assert.equal(hover.border,'rgb(255, 120, 53)')
    assert.ok(hover.y <= -6 && hover.y >= -8 && hover.zoom > 1 && hover.zoom < 1.1)
    assert.ok(hover.topSpace >= 10 && hover.bottomSpace >= 10 && hover.leftSpace >= 8)
    assert.ok(hover.shadow !== 'none' && hover.arrowX > 0 && hover.arrowY < 0)
    assert.equal(hover.height,before.height)
    assert.equal((await cards.nth(1).boundingBox()).x,nextBox.x)
    assert.equal((await cards.nth(1).boundingBox()).y,nextBox.y)
    if (width === 1440) await page.locator('.work-rail').screenshot({path:evidence+'/work-after.jpg',quality:82})
    await page.mouse.move(0,0)
    await page.getByRole('button',{name:'Next Software projects'}).focus()
    await page.keyboard.press('Tab')
    await hasFocusStyle()
    assert.equal((await state(first)).y,-7)
    await first.press('Enter')
    await gallery.locator('.project-media--gallery[data-status=ready]').waitFor()
    await gallery.getByRole('button',{name:'Next image'}).click()
    await gallery.getByText('2 / 2').waitFor()
    await page.keyboard.press('Escape')
    await page.emulateMedia({reducedMotion:'reduce'})
    assert.equal((await state(first)).y,0)
    assert.equal((await state(first)).zoom,1)
    assert.equal((await state(first)).border,'rgb(255, 120, 53)')
    await page.getByRole('button',{name:'Next Software projects'}).click()
    await page.waitForFunction(() => document.querySelector('.work-strip').scrollLeft > 10)
    await page.goto(fixtureOrigin+'/contact')
    const tiles = page.locator('.social-tile')
    await tiles.first().waitFor()
    assert.equal(await tiles.count(),4)
    for (const [i,a] of (await tiles.all()).entries()) {
      const b = await a.boundingBox()
      assert.ok(b.width >= 44 && Math.abs(b.width-b.height)<1 && b.x >= 0 && b.x+b.width <= width)
      for (const other of (await tiles.all()).slice(i+1)) {
        const c = await other.boundingBox()
        assert.ok(b.x+b.width+7 <= c.x || c.x+c.width+7 <= b.x || b.y+b.height+7 <= c.y || c.y+c.height+7 <= b.y)
      }
    }
    const tile = tiles.first()
    await tile.hover({position:{x:12,y:16}})
    assert.equal(await tile.locator('.social-float').evaluate(el=>getComputedStyle(el).animationName),'none')
    assert.equal(await tile.locator('.social-face').evaluate(el=>getComputedStyle(el).transform),'none')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await tile.hover({position:{x:24,y:20}})
    await delay(300)
    const tileState = await tile.evaluate(el => ({
      magnetic:el.style.getPropertyValue('--pull-x'), transform:getComputedStyle(el.querySelector('.social-face')).transform,
      label:getComputedStyle(el.querySelector('.social-name')).opacity, indicator:getComputedStyle(el.querySelector('.social-external')).opacity,
      border:getComputedStyle(el.querySelector('.social-face')).borderColor,
    }))
    assert.ok(tileState.magnetic && tileState.transform.startsWith('matrix3d'))
    assert.equal(tileState.label,'1'); assert.equal(tileState.indicator,'1')
    assert.equal(tileState.border,'rgb(228, 64, 95)')
    await page.mouse.down()
    await delay(280)
    assert.equal(await tile.locator('.social-face').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).a),.97)
    await page.mouse.move(0,0)
    await page.mouse.up()
    await tile.focus()
    await tile.press('Tab')
    await page.waitForFunction(() => document.querySelector('.social-tile:focus-visible .social-name') &&
      getComputedStyle(document.querySelector('.social-tile:focus-visible .social-name')).opacity === '1')
    assert.equal(new Set(await tiles.locator('.social-float').evaluateAll(els=>els.map(el=>getComputedStyle(el).animationDelay))).size,4)
    if (width === 1440 || width === 320) await page.locator('.contact-opening').screenshot({path:evidence+'/contact-after-'+width+'.jpg',quality:82})
    metrics.push({width,cardLift:hover.y,topGutter:hover.topSpace,sideGutter:hover.leftSpace,tileTargets:4})
  }

  for (let count=0;count<=4;count++) {
    const fields = ['instagram','linkedin','whatsapp','x_url']
    const profile = Object.fromEntries(fields.slice(0,count).map(key=>[key,fixtureTables.profile_settings[0][key]]))
    const endpoint = fixtureOrigin+'/rest/v1/profile_settings*'
    await page.route(endpoint, r=>r.fulfill({json:[profile]}))
    await page.setViewportSize({width:320,height:720})
    await page.goto(fixtureOrigin+'/contact',{waitUntil:'networkidle'})
    assert.equal(await page.locator('.social-tile').count(),count)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320)
    await page.unroute(endpoint)
  }
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
  await page.reload({waitUntil:'networkidle'})
  const touchTile = page.locator('.social-tile').first()
  await touchTile.dispatchEvent('pointermove',{pointerType:'touch',clientX:15,clientY:15})
  assert.equal(await touchTile.evaluate(el=>el.style.getPropertyValue('--pull-x')),'')
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false})

  requests.clear()
  await page.setViewportSize({width:1440,height:900})
  await page.mouse.move(0,0)
  await page.goto(fixtureOrigin+'/work',{waitUntil:'networkidle'})
  const visible = await cards.evaluateAll(els=>els.filter(el => {
    const b=el.getBoundingClientRect(), r=el.parentElement.getBoundingClientRect()
    return b.left<r.right && b.right>r.left && b.top<innerHeight
  }).length)
  const requestedAtRest=covers.filter(url=>requests.has(url)).length
  assert.equal(requestedAtRest,visible+2)
  assert.equal(await cards.last().locator('img').getAttribute('src'),null)
  assert.equal(await first.locator('img').getAttribute('fetchpriority'),'high')
  const initial = await frame.boundingBox()
  const priorIntent = requests.get(galleryUrl) || 0
  await first.hover()
  await page.waitForFunction(url=>performance.getEntriesByName(url).length>0,galleryUrl)
  await page.mouse.move(0,0)
  await first.hover()
  await delay(240)
  assert.equal(requests.get(galleryUrl),priorIntent+1)
  await cards.nth(10).scrollIntoViewIfNeeded()
  await cards.nth(10).locator('[data-status=ready]').waitFor()
  assert.ok(requests.has(covers[10]))
  await first.scrollIntoViewIfNeeded()
  assert.equal(requests.get(covers[0]),1)
  await page.route(covers[0],route=>route.fulfill({status:503,body:''}))
  await page.reload()
  await first.locator('[data-status=error]').waitFor()
  const failed = await frame.boundingBox()
  assert.deepEqual([failed.width,failed.height],[initial.width,initial.height])
  await first.click()
  await gallery.getByRole('button',{name:'Retry image'}).waitFor()
  const errorBox = await gallery.locator('.project-media--gallery').boundingBox()
  await page.unroute(covers[0])
  await gallery.getByRole('button',{name:'Retry image'}).click()
  await gallery.locator('.project-media--gallery[data-status=ready]').waitFor()
  const loadedBox = await gallery.locator('.project-media--gallery').boundingBox()
  assert.deepEqual(loadedBox,errorBox)
  await page.keyboard.press('Escape')
  await first.locator('[data-status=ready]').waitFor()
  await page.goto(fixtureOrigin)
  const featured = page.locator('.home-projects .ui-project').first()
  await featured.hover()
  await featured.locator('[data-status=ready]').waitFor()
  await delay(300)
  assert.equal((await state(featured)).y,-7)
  await featured.click()
  await gallery.waitFor()
  await cdp.detach()
  await writeFile(evidence+'/polish-results.json',JSON.stringify({metrics,visible,requestedAtRest,
    carouselCount:covers.length,coverRetries:true,galleryRetries:true,stableImageBoxes:true},null,2)+'\n')
})
console.log('Phase 16 passed all five widths, card hover/focus, scrolling, gallery, social states, cover scheduling, intent reuse, retries and layout stability.')
