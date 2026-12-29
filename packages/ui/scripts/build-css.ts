/**
 * Writes dist/styles.css for apps without Panda. Panda's layer names are common ones, such as "base"
 * and "utilities", so everything goes into one layer of our own. An app then has one name to place.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const file = 'dist/styles.css'

execFileSync('panda', ['cssgen', '--outfile', file, '--max-warnings', '0'], { stdio: 'inherit' })
writeFileSync(file, `@layer paperglass {\n${readFileSync(file, 'utf8')}}\n`)
