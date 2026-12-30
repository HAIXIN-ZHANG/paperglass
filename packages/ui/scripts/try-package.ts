/**
 * Packs the package as npm would, installs that file in an empty app and builds the app. It finds what
 * the tests of the source cannot: a file that is not in the package, or an export that leads nowhere.
 * `node scripts/try-package.ts <folder>` leaves the packed file in that folder.
 */
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const read = (file: string) => JSON.parse(readFileSync(file, 'utf8')) as { name: string; devDependencies: Record<string, string> }
const own = read('package.json')
const versions = { ...read('../../package.json').devDependencies, ...own.devDependencies }
const pick = (...names: string[]) => Object.fromEntries(names.map((name) => {
  if (!versions[name]) throw new Error(`No version of ${name} here`)
  return [name, versions[name]]
}))

const app = mkdtempSync(join(tmpdir(), 'try-package-'))
const packed = process.argv[2] ? resolve(process.argv[2]) : app
const inApp = (command: string, ...args: string[]) => execFileSync(command, args, { cwd: app, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
const contains = (what: string, text: string, ...parts: string[]) => {
  const missing = parts.filter((part) => !text.includes(part))
  if (missing.length > 0) throw new Error(`${what} has no ${missing.join(', ')}`)
  console.log(`✓ ${what}`)
}

try {
  mkdirSync(packed, { recursive: true })
  execFileSync('npm', ['pack', '--pack-destination', packed], { stdio: ['ignore', 'ignore', 'inherit'] })
  const file = readdirSync(packed).filter((name) => name.endsWith('.tgz'))
  if (file.length !== 1) throw new Error(`Expected one packed file in ${packed}, found ${file.length}`)

  cpSync('tests/consumer', app, { recursive: true })
  writeFileSync(join(app, 'package.json'), JSON.stringify({
    private: true,
    type: 'module',
    dependencies: { [own.name]: `file:${join(packed, file[0] as string)}`, ...pick('react', 'react-dom') },
    devDependencies: pick('@pandacss/dev', '@types/react', '@types/react-dom', 'typescript', 'vite'),
  }))
  writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2023', lib: ['ES2023', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx',
      strict: true, noUncheckedSideEffectImports: true, allowImportingTsExtensions: true, noEmit: true, types: [],
    },
    include: ['*.tsx'],
  }))
  inApp('npm', 'install', '--no-audit', '--no-fund', '--prefer-offline')
  const installed = join(app, 'node_modules', own.name)
  contains('The package', readdirSync(installed).join(' '), 'README.md', 'LICENSE', 'dist', 'styled-system')

  inApp('npx', 'tsc')
  console.log('✓ Types in a strict app')

  inApp('npx', 'vite', 'build', '--logLevel', 'error', '--ssr', 'server.tsx', '--outDir', 'server')
  contains('HTML from a server', inApp('node', 'server/server.js'), 'href="/guide"', 'href="/updates"', 'aria-label="Search"', 'pg-button', 'role="tab"', 'role="combobox"', 'value="30/12/2026"')

  inApp('npx', 'vite', 'build', '--logLevel', 'error')
  const assets = readdirSync(join(app, 'dist/assets'))
  const css = assets.filter((name) => name.endsWith('.css')).map((name) => readFileSync(join(app, 'dist/assets', name), 'utf8')).join('')
  contains('CSS of an app without Panda', css, '@layer paperglass', '.pg-button', '.pg-dialog')

  inApp('npx', 'panda', 'codegen', '--silent')
  inApp('npx', 'panda', 'cssgen', '--silent', '--outfile', 'panda.css')
  contains('CSS of an app with Panda', readFileSync(join(app, 'panda.css'), 'utf8'), '.pg-button', '.pg-dialog')
} finally {
  rmSync(app, { recursive: true, force: true })
}
