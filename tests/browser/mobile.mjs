import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { browserSession } from './session.mjs'
import { fixtureOrigin, fixtureTables, routes } from './fixture.mjs'
import { attachAdminBackend } from './admin-backend.mjs'

const widths = [320,375,390,430,768,1024,1440]
const evidence = 'V2-DOCUMENTATION/evidence/responsive'
const rows = []
const long = 'LongUnbrokenPortfolioValue'.repeat(8)
fixtureTables.profile_settings[0].hero_description = long
fixtureTables.profile_settings[0].about_text = long
fixtureTables.services[0].title = long
fixtureTables.projects[1].category = long
await mkdir(evidence,{recursive:true})
async function measure(page,path,width,height) {
  const result = await page.evaluate(() => {
    const outside = [...document.querySelectorAll('main a,main button,main summary,main input,main select,main textarea,main h1,main h2,main p')]
      .filter(el => el.getClientRects().length && !el.closest('.work-strip,.work-thumbs'))
      .filter(el => {
        const box = el.getBoundingClientRect()
        return box.left < -1 || box.right > innerWidth + 1
      }).map(el => el.tagName + '.' + el.className)
    return {documentWidth:document.documentElement.scrollWidth,outside}
  })
  assert.equal(result.documentWidth,width,path+' '+width+'x'+height+' '+result.outside.join(', '))
  assert.deepEqual(result.outside,[],path)
  rows.push({path,width,height,...result})
}
await browserSession(async page => {
  for (const width of widths) {
    for (const height of [Math.max(812,width+100), Math.min(900,Math.round(width*.68))]) {
      await page.setViewportSize({width,height})
      for (const path of routes) {
        await page.goto(fixtureOrigin + path)
        const main = page.getByRole('main')
        await main.getByRole('heading',{level:1}).waitFor()
        await page.waitForFunction(() => !document.querySelector('.ui-status-loading'))
        if (path === '/services') await main.locator('summary').first().press('Enter')
        if (path === '/admin/add-project') await main.getByLabel('Email').waitFor()
        await measure(page,path,width,height)
        if (height > width && [320,1440].includes(width)) {
          const label = path.replaceAll('/','-') || '-home'
          await page.screenshot({path:evidence+'/route'+label+'-'+width+'.jpg',quality:67})
        }
      }
      if (width <= 768) {
        const menu = page.getByRole('button',{name:'Menu'})
        await menu.press('Enter')
        const admin = page.getByRole('navigation').getByRole('link',{name:'Admin'})
        await admin.focus()
        await admin.press('Escape')
        assert.ok(await menu.evaluate(el => el === document.activeElement))
      }
    }
  }
  const {db} = await attachAdminBackend(page)
  try {
    await page.goto(fixtureOrigin+'/admin/add-project')
    await page.getByLabel('Email').fill('fixture-admin@example.test')
    await page.getByLabel('Password').fill('test-only')
    await page.getByRole('button',{name:'Sign in'}).click()
    const manage = page.getByRole('button',{name:'Manage',exact:true})
    await manage.waitFor()
    for (const width of widths) {
      for (const height of [Math.max(812,width+100), Math.min(900,Math.round(width*.68))]) {
        await page.setViewportSize({width,height})
        await page.getByRole('button',{name:'Add',exact:true}).click()
        await measure(page,'Admin / Add',width,height)
        await manage.click()
        await page.getByRole('heading',{name:'Legacy project'}).waitFor()
        await measure(page,'Admin / Manage',width,height)
      }
    }
  } finally { await db.close() }
})
await writeFile(evidence+'/matrix.json',JSON.stringify(rows,null,2)+'\n')
console.log(rows.length+' route/state/viewport combinations passed layout checks.')
