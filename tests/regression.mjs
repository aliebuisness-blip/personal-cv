import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const suites = [
  'database/permissions', 'browser/foundations', 'browser/home', 'browser/work', 'browser/services',
  'browser/about', 'browser/contact', 'browser/admin', 'browser/motion', 'browser/mobile', 'browser/release-preview',
]
const summary = []
for (const suite of suites) {
  const started = Date.now()
  const result = spawnSync(process.execPath, ['tests/' + suite + '.mjs'], {
    stdio:'inherit', env:{...process.env, PRESERVE_CHECKPOINT_EVIDENCE:'1'},
  })
  if (result.error) throw result.error
  summary.push({suite, exitCode:result.status, elapsedMs:Date.now()-started})
  writeFileSync('V2-DOCUMENTATION/evidence/regression.json',JSON.stringify(summary,null,2)+'\n')
  if (result.status !== 0) process.exit(result.status ?? 1)
}
console.log('All ' + suites.length + ' isolated regression suites passed.')
