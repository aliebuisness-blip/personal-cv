import assert from 'node:assert/strict'
import { createDatabase, withRole } from './fixture.mjs'

const db = await createDatabase()
try {
  const query = (who, sql, params) => withRole(db, who, tx => tx.query(sql, params))
  const admin = (sql, params) => query('admin', sql, params)
  // Inspect the isolated category contract before inserting projects.
  const column = await db.query("select data_type from information_schema.columns where table_name='projects' and column_name='category'")
  assert.equal(column.rows[0].data_type, 'text')
  const checks = await db.query("select pg_get_constraintdef(oid) as def from pg_constraint where conrelid='public.projects'::regclass")
  assert.ok(checks.rows.every(({def}) => !def.includes('category')))
  await admin("insert into projects(id,title,category,is_published) values ('old','Legacy','Unknown legacy',true),('draft','Draft','Software',false)")
  await admin("insert into services values ('shown','Shown','',true,1),('hidden','Hidden','',false,2)")
  await admin("insert into profile_settings values ('profile','fixture@example.test')")
  const media = "insert into storage.objects values ('portfolio-images','projects/gallery/test.png')"
  for (const who of ['anonymous','member']) {
    assert.deepEqual((await query(who,'select id from projects')).rows, [{id:'old'}])
    assert.deepEqual((await query(who,'select id from services')).rows, [{id:'shown'}])
    assert.equal((await query(who,'select * from profile_settings')).rows.length, 1)
    for (const [table, field] of [['projects','title'],['services','title'],['profile_settings','email']]) {
      await assert.rejects(query(who,'insert into ' + table + '(' + field + ") values ('test')"), {code:'42501'})
      assert.equal((await query(who,'update ' + table + ' set ' + field + "='test' returning *")).rows.length, 0)
      assert.equal((await query(who,'delete from ' + table + ' returning *')).rows.length, 0)
    }
    await assert.rejects(query(who,media), {code:'42501'})
  }
  for (const category of ['UI/UX','Branding','Website','Dashboard','App Design','Full Stack Dev','Software']) {
    const {rows:[{id}]} = await admin('insert into projects(title,category) values ($1,$1) returning id',[category])
    assert.deepEqual((await admin("update projects set title='Edited' where id=$1 returning category",[id])).rows, [{category}])
    await admin('delete from projects where id=$1',[id])
  }
  assert.deepEqual((await admin("select id,category from projects where id='old'")).rows,[{id:'old',category:'Unknown legacy'}])
  await admin(media)
  for (const who of ['anonymous','member','admin']) {
    assert.equal((await query(who,"update storage.objects set name='other' returning *")).rows.length, 0)
    assert.equal((await query(who,'delete from storage.objects returning *')).rows.length, 0)
  }
  for (const [bucket,path] of [['other','projects/cover/test.jpg'],['portfolio-images','other/test.jpg']]) {
    await assert.rejects(admin('insert into storage.objects values ($1,$2)',[bucket,path]),{code:'42501'})
  }
  console.log('PostgreSQL passed category introspection, Software CRUD, legacy retention, public visibility and anonymous/member/admin RLS checks.')
} finally { await db.close() }
