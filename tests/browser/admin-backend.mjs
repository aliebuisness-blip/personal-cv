import { randomUUID } from 'node:crypto'
import { createDatabase, withRole } from '../database/fixture.mjs'
import { fixtureOrigin } from './fixture.mjs'

// Isolated HTTP adapter for the SDK routes used by the admin. Every project
// and object metadata operation executes as a non-owner PostgreSQL role.
export async function attachAdminBackend(page) {
  const db = await createDatabase()
  const sessions = new Map()
  const objects = new Set()
  const failure = { nextMutation:false, afterInsert:false }
  await db.query("insert into projects(id,title,category,is_published) values ('legacy','Legacy project','Unlisted category',true)")
  await page.route(fixtureOrigin + '/auth/v1/**', async route => {
    const req = route.request()
    if (req.url().includes('/logout')) {
      sessions.delete(req.headers().authorization)
      return route.fulfill({status:204})
    }
    if (!req.url().includes('/token?grant_type=password')) return route.fulfill({status:404})
    const {email, password} = req.postDataJSON()
    const known = ['fixture-admin@example.test','member@example.test']
    if (!known.includes(email) || password !== 'test-only') return route.fulfill({status:400,json:{message:'Invalid fixture login'}})
    const user = {id:randomUUID(),email, aud:'authenticated', app_metadata:{provider:'email'}, user_metadata:{}}
    const exp = Math.floor(Date.now()/1000) + 3600
    const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')
    const token = [encode({alg:'HS256',typ:'JWT'}),encode({sub:user.id, email, exp, role:'authenticated'}),'fixture'].join('.')
    sessions.set('Bearer ' + token, email === known[0] ? 'admin' : 'member')
    return route.fulfill({json:{access_token:token,refresh_token:randomUUID(),token_type:'bearer',expires_in:3600,expires_at:exp,user}})
  })
  const query = (req,sql,params) => withRole(db,sessions.get(req.headers().authorization) || 'anonymous', tx => tx.query(sql,params))
  await page.route(fixtureOrigin + '/storage/v1/object/**', async route => {
    const req = route.request()
    const path = new URL(req.url()).pathname.split('/portfolio-images/')[1]
    if (req.method() === 'GET' && objects.has(path)) return route.fulfill({path:'src/pages/MyPic.jpeg',contentType:'image/jpeg'})
    if (req.method() !== 'POST' || !path) return route.fulfill({status:404})
    try {
      await query(req,'insert into storage.objects values ($1,$2)',['portfolio-images',path])
      objects.add(path)
      return route.fulfill({json:{Key:path,Id:randomUUID()}})
    } catch { return route.fulfill({status:403,json:{message:'Upload denied'}}) }
  })
  const columns = new Set(['title','category','short_description','full_description','year','live_url','github_url',
    'cover_image_url','gallery_images','is_featured','is_published'])
  await page.route(fixtureOrigin + '/rest/v1/projects*', async route => {
    const req = route.request()
    const params = new URL(req.url()).searchParams
    const data = req.postDataJSON() || {}
    const keys = Object.keys(data)
    if (keys.some(key => !columns.has(key))) return route.fulfill({status:400})
    const values = Object.values(data)
    const filters = []
    for (const key of ['id','is_published','is_featured']) {
      if (!params.has(key)) continue
      if (params.get(key) === 'is.null') {
        filters.push(key + ' is null')
        continue
      }
      values.push(params.get(key).slice(3))
      filters.push(key + '=$' + values.length)
    }
    const where = filters.length ? ' where ' + filters.join(' and ') : ''
    let sql
    switch (req.method()) {
      case 'GET': sql = 'select * from projects' + where + ' order by created_at desc'; break
      case 'POST': sql = 'insert into projects (' + keys.join(',') + ') values (' + keys.map((_,i) => '$'+(i+1)).join(',') + ') returning id'; break
      case 'PATCH': sql = 'update projects set ' + keys.map((key,i) => key+'=$'+(i+1)).join(',') + where + ' returning id'; break
      case 'DELETE': sql = 'delete from projects' + where + ' returning id'; break
      default: return route.fulfill({status:405})
    }
    try {
      if (failure.nextMutation && req.method() !== 'GET') {
        failure.nextMutation = false
        return route.fulfill({status:409,json:{message:'Fixture rejected save'}})
      }
      const {rows} = await query(req,sql,values)
      if (req.method() === 'POST' && failure.afterInsert) {
        failure.afterInsert = false
        return route.fulfill({status:503,json:{message:'Fixture interrupted after insert'}})
      }
      const single = req.headers().accept?.includes('vnd.pgrst.object')
      if (single && rows.length !== 1) return route.fulfill({status:406,json:{message:'Expected one row'}})
      return route.fulfill({json:single ? rows[0] : rows})
    } catch (error) {
      return route.fulfill({status:400,json:{message:error.message}})
    }
  })
  return {db, objects, failure}
}
