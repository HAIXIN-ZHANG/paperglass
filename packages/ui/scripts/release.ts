/**
 * Tells a release from every other change. A release is the merged pull request that `version.yml` opened, and it
 * holds nothing but versions, the changelog and the changesets it used up. Anything else is never sent to npm.
 *
 * `node scripts/release.ts pull-request` says whether a pull request is a release, and fails when it brings more along.
 * `node scripts/release.ts push` says which version a push to main releases, if any, and fails when something is off.
 * `node scripts/release.ts planned <version>` fails when that push is not what the changesets of main asked for.
 * `node scripts/release.ts packed <folder> <version>` fails when the packed file is not that version.
 */
import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

export interface Pull {
  user: { login: string; type: string }
  head: { ref: string; repo: { full_name: string } | null }
  base: { ref: string }
  merged_at: string | null
  merge_commit_sha: string | null
}
interface Context {
  cwd: string
  env: Partial<Record<string, string>>
  /** Milliseconds before GitHub is asked again. */
  wait?: number
}

const name = 'paperglass'
const branch = 'changeset-release/main'
const manifest = 'packages/ui/package.json'
const changelog = 'packages/ui/CHANGELOG.md'
/** Where the version stands. A new workspace that depends on the package belongs here too. */
const versions: Record<string, string[][]> = {
  [manifest]: [['version']],
  'apps/storybook/package.json': [['dependencies', name]],
  'package-lock.json': [['packages', 'packages/ui', 'version'], ['packages', 'apps/storybook', 'dependencies', name]],
}

const eventOf = ({ env }: Context): unknown => JSON.parse(readFileSync(env.GITHUB_EVENT_PATH ?? '', 'utf8'))
const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 2 ** 26 })
const changes = (cwd: string, before: string, after: string) =>
  git(cwd, 'diff', '--name-status', '--no-renames', '-z', before, after).split('\0').slice(0, -1)
    .reduce<[how: string, file: string][]>((all, part, i, parts) => (i % 2 ? all : [...all, [part, parts[i + 1] ?? '']]), [])
const read = (cwd: string, commit: string, file: string) => git(cwd, 'show', `${commit}:${file}`)
const versionAt = (cwd: string, commit: string) => (JSON.parse(read(cwd, commit, manifest)) as { version: string }).version

const isRelease = ({ user, head, base }: Pull, repository: string | undefined) =>
  user.login === 'github-actions[bot]' && user.type === 'Bot' && head.repo?.full_name === repository && head.ref === branch && base.ref === 'main'

function checkTitle(text: string, version: string) {
  const title = /^## (.*)$/m.exec(text)?.[1]?.trim()
  if (title !== version) throw new Error(`CHANGELOG.md starts with ${title ?? 'no version'}, and the package has ${version}`)
}

/** Numbers only: a version for trying out, such as 1.0.0-beta.1, needs a tag of its own on npm, which `release.yml` does not set. */
function comesAfter(version: string, old: string) {
  const [a, b] = [version, old].map((text) => /^(\d+)\.(\d+)\.(\d+)$/.exec(text)?.slice(1).map(Number))
  if (!a || !b) return false
  const i = a.findIndex((part, at) => part !== b[at])
  return i >= 0 && Number(a[i]) > Number(b[i])
}

/** The JSON of a file, with another version where the version stands. */
function withVersion(text: string, paths: string[][], version: string) {
  const json = JSON.parse(text) as Record<string, unknown>
  for (const path of paths) {
    const last = path.at(-1) ?? ''
    const parent = path.slice(0, -1).reduce((at, key) => at[key] as Record<string, unknown>, json)
    parent[last] = version
  }
  return JSON.stringify(json)
}

/** Fails unless the only difference is what Changesets writes for a release. Gives the version. */
function checkRelease(cwd: string, before: string, after: string) {
  const all = changes(cwd, before, after)
  const extra = all.filter(([how, file]) => !(
    (how === 'M' && file in versions) || ('AM'.includes(how) && file === changelog) || (how === 'D' && /^\.changeset\/[^/]+\.md$/.test(file))
  ))
  if (extra.length > 0) throw new Error(`A release does not change ${extra.map(([, file]) => file).join(', ')}`)

  const [old, version] = [versionAt(cwd, before), versionAt(cwd, after)]
  if (!comesAfter(version, old)) throw new Error(`${version} does not come after ${old}`)
  checkTitle(read(cwd, after, changelog), version)
  for (const [file, paths] of Object.entries(versions)) {
    if (withVersion(read(cwd, before, file), paths, version) !== JSON.stringify(JSON.parse(read(cwd, after, file)))) {
      throw new Error(`A release changes nothing but the version in ${file}`)
    }
  }
  return version
}

/** What Changesets itself would release from this commit. It reads files, so it gets a copy of the repository. */
function planAt(cwd: string, commit: string) {
  const folder = mkdtempSync(join(tmpdir(), 'plan-'))
  try {
    git(cwd, 'clone', '--quiet', '--shared', '--no-checkout', '.', folder)
    // It compares with a branch of this name, and nothing has changed since.
    git(folder, 'checkout', '--quiet', '--no-track', '-B', 'main', git(cwd, 'rev-parse', commit).trim())
    execFileSync(process.execPath, [fileURLToPath(import.meta.resolve('@changesets/cli/bin.js')), 'status', '--output', 'plan.json'], { cwd: folder, stdio: ['ignore', 'ignore', 'inherit'] })
    return JSON.parse(readFileSync(join(folder, 'plan.json'), 'utf8')) as { changesets: { id: string }[]; releases: { name: string; newVersion: string }[] }
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

/** Fails unless the version is the one that the changesets ask for, and all of them are used up. Needs what `npm ci` installs. */
function checkPlan(cwd: string, before: string, after: string, version: string) {
  const { changesets, releases } = planAt(cwd, before)
  const planned = releases.find((release) => release.name === name)?.newVersion
  if (version !== planned) throw new Error(`The release is ${version}, and the changesets make it ${planned ?? 'none'}`)
  const used = changes(cwd, before, after).flatMap(([how, file]) => (how === 'D' ? [file] : []))
  const left = changesets.map(({ id }) => id).filter((id) => !used.includes(`.changeset/${id}.md`)).sort()
  if (left.length > 0) throw new Error(`The release leaves changesets that it has to use up: ${left.join(', ')}`)
}

/** The commit is where main stood after the merge, whether by a merge commit, a squash or a rebase. */
async function mergedAsRelease({ env, wait = 5000 }: Context, commit: string) {
  const repository = env.GITHUB_REPOSITORY ?? ''
  const query = new URLSearchParams({ state: 'closed', base: 'main', head: `${repository.split('/')[0] ?? ''}:${branch}`, sort: 'updated', direction: 'desc' })
  // GitHub may need a moment to know the merge.
  for (let left = 4; left > 0; left--) {
    const answer = await fetch(`${env.GITHUB_API_URL ?? ''}/repos/${repository}/pulls?${query}`, { headers: { authorization: `Bearer ${env.GITHUB_TOKEN ?? ''}` } })
    if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`)
    const pulls = await answer.json() as Pull[]
    if (pulls.some((pull) => pull.merged_at && pull.merge_commit_sha === commit && isRelease(pull, repository))) return true
    if (left > 1) await setTimeout(wait)
  }
  return false
}

/** The version that this push releases. */
export async function push(context: Context) {
  const { cwd } = context
  const { before, after } = eventOf(context) as { before: string; after: string }
  const [old, version] = [versionAt(cwd, before), versionAt(cwd, after)]
  const how = changes(cwd, before, after).find(([, file]) => file === changelog)?.[0]
  if (version === old && !how) return undefined
  if (await mergedAsRelease(context, after)) return checkRelease(cwd, before, after)
  if (version !== old) throw new Error(`The version went from ${old} to ${version}, and only a release may do that`)
  if (how === 'D') throw new Error('CHANGELOG.md is gone')
  return undefined
}

/** Whether this pull request is a release, which needs no changeset. Expects the merge commit that GitHub makes for it. */
export function pullRequest(context: Context) {
  const { pull_request: pull } = eventOf(context) as { pull_request: Pull }
  if (!isRelease(pull, context.env.GITHUB_REPOSITORY)) return false
  checkPlan(context.cwd, 'HEAD^1', 'HEAD', checkRelease(context.cwd, 'HEAD^1', 'HEAD'))
  return true
}

/** The same question for a push, before anything is sent. `push` cannot ask it, because it runs where nothing is installed. */
export function planned(context: Context, version: string) {
  const { before, after } = eventOf(context) as { before: string; after: string }
  checkPlan(context.cwd, before, after, version)
}

export function packed(folder: string, version: string) {
  const files = readdirSync(folder).filter((file) => file.endsWith('.tgz'))
  if (files.join() !== `${name}-${version}.tgz`) throw new Error(`Expected ${name}-${version}.tgz alone, found ${files.join(', ')}`)
  const inside = (file: string) => execFileSync('tar', ['-xzOf', join(folder, files.join()), `package/${file}`], { encoding: 'utf8' })
  const own = JSON.parse(inside('package.json')) as { name: string; version: string }
  if (own.name !== name || own.version !== version) throw new Error(`The packed file is ${own.name}@${own.version}, and the release is ${name}@${version}`)
  checkTitle(inside('CHANGELOG.md'), version)
}

if (import.meta.main) {
  const context = { cwd: process.cwd(), env: process.env }
  const [command, first = '', second = ''] = process.argv.slice(2)
  const tell = (line: string) => {
    console.log(line)
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${line}\n`)
  }
  if (command === 'pull-request') tell(`release=${pullRequest(context)}`)
  else if (command === 'push') tell(`version=${await push(context) ?? ''}`)
  else if (command === 'planned') planned(context, first)
  else if (command === 'packed') packed(first, second)
  else throw new Error('Expected pull-request, push, planned or packed')
}
