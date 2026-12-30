import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from 'vitest'
import { packed, planned, pullRequest, push, type Pull } from '../scripts/release.ts'

// A repository with the files that a release touches, and an API that knows one pull request. GitHub itself is not asked.
let folder: string
let server: Server
let pulls: Pull[]
let asked: string[]
let emptyAnswers: number

const git = (...args: string[]) => execFileSync('git', args, {
  cwd: folder, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_AUTHOR_NAME: 'a', GIT_AUTHOR_EMAIL: 'a@example.com', GIT_COMMITTER_NAME: 'a', GIT_COMMITTER_EMAIL: 'a@example.com' },
}).trim()
const write = (file: string, content: unknown) => {
  mkdirSync(dirname(join(folder, file)), { recursive: true })
  writeFileSync(join(folder, file), typeof content === 'string' ? content : JSON.stringify(content, null, 2))
}
const commit = () => { git('add', '-A'); git('commit', '-qm', 'x'); return git('rev-parse', 'HEAD') }

const ui = 'packages/ui/package.json'
const changelog = 'packages/ui/CHANGELOG.md'
const versions = (version: string, more: object = {}) => {
  write(ui, { name: 'paperglass', version, ...more })
  write('apps/storybook/package.json', { name: 'storybook', dependencies: { paperglass: version, react: '19.0.0' } })
  write('package-lock.json', { packages: {
    'packages/ui': { name: 'paperglass', version }, 'apps/storybook': { dependencies: { paperglass: version, react: '19.0.0' } }, 'node_modules/react': { version: '19.0.0', integrity: 'sha512-a' },
  } })
}
const entry = (version: string) => `# paperglass\n\n## ${version}\n\n### Minor Changes\n\n- x\n`

const changeset = (file: string, bump?: 'major' | 'minor' | 'patch') => { write(`.changeset/${file}.md`, bump ? `---\n"paperglass": ${bump}\n---\n\nx\n` : '---\n---\n') }

/** What the bot commits: the versions, the changelog and no changeset any more. */
const release = (version = '0.2.0', title = version) => {
  versions(version)
  write(changelog, `${entry(title)}\n## 0.1.0\n\n- first\n`)
  for (const file of readdirSync(join(folder, '.changeset'))) if (file.endsWith('.md')) rmSync(join(folder, '.changeset', file))
}

const bot = { login: 'github-actions[bot]', type: 'Bot' }
const person = { login: 'someone', type: 'User' }
const pull = (more: Partial<Pull> = {}): Pull => ({
  user: bot, head: { ref: 'changeset-release/main', repo: { full_name: 'o/r' } }, base: { ref: 'main' }, merged_at: '2026-12-30T00:00:00Z', merge_commit_sha: null, ...more,
})
const env = (event: object) => {
  write('../event.json', event)
  return { GITHUB_REPOSITORY: 'o/r', GITHUB_API_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, GITHUB_TOKEN: 't', GITHUB_EVENT_PATH: join(folder, '../event.json') }
}

beforeAll(async () => {
  server = createServer((request, response) => {
    asked.push(request.url ?? '')
    response.setHeader('content-type', 'application/json')
    // Git and Changesets hold this process up, and an idle connection would be gone by then.
    response.setHeader('connection', 'close')
    response.end(JSON.stringify(emptyAnswers-- > 0 ? [] : pulls))
  })
  await new Promise<void>((done) => { server.listen(0, '127.0.0.1', done) })
})
afterAll(() => { server.close() })
beforeEach(() => {
  folder = join(mkdtempSync(join(tmpdir(), 'release-')), 'repo')
  mkdirSync(folder)
  pulls = []
  asked = []
  emptyAnswers = 0
  git('init', '-qb', 'main')
  write('package.json', { name: 'workspace', private: true, workspaces: ['packages/*', 'apps/*'] })
  versions('0.1.0')
  write(changelog, entry('0.1.0'))
  write('.changeset/config.json', { baseBranch: 'main' })
  changeset('one', 'minor')
  write('packages/ui/src/button.tsx', 'export {}')
  commit()
})
afterEach(() => { rmSync(dirname(folder), { recursive: true }) })

type Merge = 'merge' | 'squash' | 'rebase'
/** Merges a branch with this change into main as GitHub does, and gives the push that follows. */
function merged(change: () => void, how: Merge = 'merge', of: Partial<Pull> = {}) {
  const before = git('rev-parse', 'HEAD')
  git('switch', '-qc', 'change')
  change()
  commit()
  git('switch', '-q', 'main')
  if (how === 'squash') { git('merge', '-q', '--squash', 'change'); git('commit', '-qm', 'Release (#1)') }
  else if (how === 'rebase') git('cherry-pick', '--no-ff', 'change')
  else git('merge', '-q', '--no-ff', '-m', 'Merge pull request #1', 'change')
  const after = git('rev-parse', 'HEAD')
  pulls = [pull({ merge_commit_sha: after, ...of })]
  return push({ cwd: folder, env: env({ ref: 'refs/heads/main', before, after, forced: false }), wait: 1 })
}

test.each<Merge>(['merge', 'squash', 'rebase'])('a merged release is released (%s)', async (how) => {
  expect(await merged(release, how)).toBe('0.2.0')
  expect(asked[0]).toContain('head=o%3Achangeset-release%2Fmain')
})

test('the first release makes the changelog', async () => {
  rmSync(join(folder, changelog))
  versions('0.0.0')
  commit()
  expect(await merged(() => { release('0.1.0') })).toBe('0.1.0')
})

test('it waits for GitHub to know the merge', async () => {
  emptyAnswers = 2
  expect(await merged(release)).toBe('0.2.0')
  expect(asked).toHaveLength(3)
})

const ordinary = { user: person, head: { ref: 'fix', repo: { full_name: 'o/r' } } }
test('a corrected changelog is not a release', async () => {
  expect(await merged(() => { appendFileSync(join(folder, changelog), 'more') }, 'merge', ordinary)).toBeUndefined()
})
test('nor is another change of the package.json', async () => {
  expect(await merged(() => { versions('0.1.0', { keywords: ['ui'] }) }, 'merge', ordinary)).toBeUndefined()
})

test.each<[string, () => void, Partial<Pull>, string]>([
  ['an ordinary change of the version and the changelog', release, ordinary, 'only a release'],
  ['a release from a fork', release, { head: { ref: 'changeset-release/main', repo: { full_name: 'x/r' } } }, 'only a release'],
  ['a release from a fork that is gone', release, { head: { ref: 'changeset-release/main', repo: null } }, 'only a release'],
  ['a release that a person opened', release, { user: person }, 'only a release'],
  ['a release into another branch', release, { base: { ref: 'next' } }, 'only a release'],
  ['a release that is another commit', release, { merge_commit_sha: 'f'.repeat(40) }, 'only a release'],
  ['a release that is closed and not merged', release, { merged_at: null }, 'only a release'],
  ['an ordinary change of the version alone', () => { versions('0.2.0') }, ordinary, 'only a release'],
  ['an ordinary change that deletes the changelog', () => { rmSync(join(folder, changelog)) }, ordinary, 'CHANGELOG.md is gone'],
  ['a release without a changelog', () => { release(); rmSync(join(folder, changelog)) }, {}, 'CHANGELOG.md'],
  ['a release that leaves the changelog alone', () => { release(); write(changelog, entry('0.1.0')) }, {}, 'CHANGELOG.md starts with 0.1.0'],
  ['a release with the title of another version', () => { release('0.2.0', '0.3.0') }, {}, 'CHANGELOG.md starts with 0.3.0'],
  ['a release with the same version', () => { release('0.1.0', '0.1.0') }, {}, 'does not come after'],
  ['a release with a lower version', () => { release('0.0.9') }, {}, 'does not come after'],
  ['a release with a version for trying out', () => { release('0.2.0-beta.1') }, {}, 'does not come after'],
])('nothing is sent after %s', async (_, change, of, message) => {
  await expect(merged(change, 'merge', of)).rejects.toThrow(message)
})

test('10 comes after 9', async () => {
  versions('0.9.0')
  commit()
  expect(await merged(() => { release('0.10.0') })).toBe('0.10.0')
})

test('nothing is sent when GitHub does not answer', async () => {
  const before = git('rev-parse', 'HEAD')
  release()
  const after = commit()
  await expect(push({ cwd: folder, env: { ...env({ ref: 'refs/heads/main', before, after, forced: false }), GITHUB_API_URL: 'http://127.0.0.1:1' }, wait: 1 })).rejects.toThrow()
})

/** Checks the merge commit that GitHub makes for a pull request. */
function opened(change: () => void, of: Partial<Pull> = {}) {
  git('switch', '-qc', 'change')
  change()
  commit()
  git('switch', '-q', 'main')
  git('merge', '-q', '--no-ff', '-m', 'Merge', 'change')
  return pullRequest({ cwd: folder, env: env({ pull_request: pull({ merged_at: null, ...of }) }) })
}

test('the pull request of a release needs no changeset', () => { expect(opened(release)).toBe(true) })

test('nor when main has gone on without it', () => {
  git('switch', '-qc', 'change')
  release()
  commit()
  git('switch', '-q', 'main')
  write('README.md', 'more')
  commit()
  git('merge', '-q', '--no-ff', '-m', 'Merge', 'change')
  expect(pullRequest({ cwd: folder, env: env({ pull_request: pull({ merged_at: null }) }) })).toBe(true)
})

type Bump = 'major' | 'minor' | 'patch' | undefined
test.each<[string, Bump[], string]>([
  ['a patch', ['patch'], '0.1.1'],
  ['a patch, a minor one, another patch and an empty one', ['patch', 'minor', 'patch', undefined], '0.2.0'],
  ['two patches and an empty one', ['patch', undefined, 'patch'], '0.1.1'],
  ['a major one among others', ['minor', 'major', undefined], '1.0.0'],
])('%s make the version that Changesets says', (_, bumps, version) => {
  rmSync(join(folder, '.changeset/one.md'))
  bumps.forEach((bump, i) => { changeset(`x${i}`, bump) })
  commit()
  expect(opened(() => { release(version) })).toBe(true)
})

test('a minor changeset and an empty one make 0.1.0 the first release', () => {
  rmSync(join(folder, changelog))
  versions('0.0.0')
  changeset('empty')
  commit()
  expect(opened(() => { release('0.1.0') })).toBe(true)
})

const unplanned: [string, () => void, string][] = [
  ['a major version for a minor changeset', () => { release('1.0.0') }, '1.0.0, and the changesets make it 0.2.0'],
  ['a patch for a minor changeset', () => { release('0.1.1') }, '0.1.1, and the changesets make it 0.2.0'],
  ['a version that is one too far', () => { release('0.3.0') }, '0.3.0, and the changesets make it 0.2.0'],
  ['the right version and all changesets left', () => { release(); changeset('one', 'minor'); changeset('two', 'patch'); changeset('empty') }, 'empty, one, two'],
  ['the right version and one changeset left', () => { release(); changeset('two', 'patch') }, 'two'],
  ['the right version and an empty changeset left', () => { release(); changeset('empty') }, 'empty'],
]
const withThree = () => { changeset('two', 'patch'); changeset('empty'); commit() }
test.each(unplanned)('a release with %s fails', (_, change, message) => {
  withThree()
  expect(() => opened(change)).toThrow(message)
})

// The same again for the push, which `release.yml` asks about before it packs.
const pushed = async (change: () => void, how?: Merge) => {
  const version = await merged(change, how) ?? ''
  planned({ cwd: folder, env: { GITHUB_EVENT_PATH: join(folder, '../event.json') } }, version)
  return version
}
test.each<Merge>(['merge', 'squash', 'rebase'])('what is merged is what the changesets ask for (%s)', async (how) => {
  withThree()
  expect(await pushed(release, how)).toBe('0.2.0')
})
test('nothing is packed after a release that they do not ask for', async () => {
  await expect(pushed(() => { release('1.0.0') })).rejects.toThrow('the changesets make it 0.2.0')
})

const source = () => { write('packages/ui/src/button.tsx', 'export const x = 1') }
test.each<[string, Partial<Pull>]>([
  ['a fork with the branch name of a release', { user: person, head: { ref: 'changeset-release/main', repo: { full_name: 'x/r' } } }],
  ['a person with the branch name of a release', { user: person }],
  ['a user with the name of the bot', { user: { ...bot, type: 'User' } }],
  ['another bot', { user: { login: 'dependabot[bot]', type: 'Bot' } }],
  ['a release into another branch', { base: { ref: 'next' } }],
  ['an ordinary change', ordinary],
])('%s needs a changeset', (_, of) => {
  expect(opened(source, of)).toBe(false)
  expect(asked).toEqual([])
})

test.each<[string, () => void, string]>([
  ['source', source, 'packages/ui/src/button.tsx'],
  ['a new file', () => { write('packages/ui/src/new.ts', '') }, 'packages/ui/src/new.ts'],
  ['a workflow', () => { write('.github/workflows/x.yml', '') }, '.github/workflows/x.yml'],
  ['the settings of Changesets', () => { write('.changeset/config.json', { access: 'public' }) }, '.changeset/config.json'],
  ['a new changeset', () => { write('.changeset/two.md', '') }, '.changeset/two.md'],
  ['a script in the package.json', () => { versions('0.2.0', { scripts: { postinstall: 'x' } }) }, ui],
  ['another dependency in the lock file', () => {
    write('package-lock.json', readFileSync(join(folder, 'package-lock.json'), 'utf8').replace('sha512-a', 'sha512-b'))
  }, 'package-lock.json'],
])('a release that brings %s along fails', (_, more, message) => {
  expect(() => opened(() => { release(); more() })).toThrow(message)
})

/** Packs a folder as npm would. */
function pack(name: string, version: string, title = version, file = `paperglass-${version}.tgz`) {
  write('../out/package/package.json', { name, version })
  write('../out/package/CHANGELOG.md', entry(title))
  const out = join(folder, '../out')
  execFileSync('tar', ['-czf', file, 'package'], { cwd: out })
  return out
}
test('the packed file is the release', () => { expect(() => { packed(pack('paperglass', '0.2.0'), '0.2.0') }).not.toThrow() })
test.each<[string, () => string, string]>([
  ['another name', () => pack('paperglas', '0.2.0'), 'paperglas@0.2.0'],
  ['another version', () => pack('paperglass', '0.1.0', '0.1.0', 'paperglass-0.2.0.tgz'), 'paperglass@0.1.0'],
  ['another changelog', () => pack('paperglass', '0.2.0', '0.1.0'), 'CHANGELOG.md starts with 0.1.0'],
  ['another file name', () => pack('paperglass', '0.2.0', '0.2.0', 'x.tgz'), 'x.tgz'],
  ['a second file', () => { pack('paperglass', '0.2.0'); return pack('paperglass', '0.2.0', '0.2.0', 'x.tgz') }, 'x.tgz'],
])('a packed file with %s is not', (_, make, message) => {
  expect(() => { packed(make(), '0.2.0') }).toThrow(message)
})
