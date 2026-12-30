# Work on Paperglass

Needs Node 24.11 or later.

```bash
npm install
npx playwright install --only-shell chromium webkit
npm run storybook   # http://localhost:6106
npm run check       # build, lint, types and tests, in the engines of Chrome and Safari
npm run try         # installs the packed package in an empty app
```

| Folder | What it holds |
| --- | --- |
| `packages/ui` | The package: tokens, components and their tests |
| `apps/storybook` | The documentation. Every story is also a test, and axe checks it |
| `docs/decisions` | Why things are the way they are |

[AGENTS.md](AGENTS.md) has the rules for the code, when a component is done, and what a review looks at.

Storybook reads components from the source and styles from the build. After a change to a token or a recipe, run `npm run build`.

The prefix is set in `packages/ui/src/prefix.ts` only. Tests compare every token with the design (`packages/ui/tests/figma-variables.json`), compute the contrast in all four themes, and fail when the CSS asks for a token that does not exist.

## Say what changed

A change that an app can notice needs a sentence for the changelog. Run `npx changeset`, choose the size and write what changes for the app, not how. Commit the file it makes in `.changeset`.

- `patch` puts something right.
- `minor` adds something. Until 1.0 it is also for a change that an app has to follow. Say then what to do.

A pull request that touches the package without one fails. When an app cannot notice the change, run `npx changeset --empty`.

## Release

1. Every merge into `main` opens or updates the draft pull request **Release**. It holds the new version and the changelog. To collect more changes, leave it.
2. When it is time, press **Ready for review**. That starts the check, which GitHub does not do for a pull request opened by a workflow. Then merge it.
3. The workflow **Release** makes sure that this is a release and nothing else, checks everything again, installs the packed package in an empty app and sends the same file to npm. There it waits and nobody can install it yet.
4. Look at it under **Staged Packages** on npm: the version, the tag `latest`, and that it comes from this repository. Then approve it with your second factor.
5. Publish the draft release on GitHub, which sets the tag.

Finish one release before you merge the next.

Only the pull request that the workflow opened may change the version. It needs no changeset, and it fails when it brings anything along but versions, the changelog and the changesets it used up. It also fails when the version is not the one the changesets ask for, or when it leaves one of them behind. To change something, merge that into `main` first. After any other change of the version, **Release** fails and sends nothing.

A version on npm cannot be replaced. When one is broken, run `npm deprecate paperglass@<version> "<what is wrong>"` and release a patch.

No token for npm is stored on GitHub. npm trusts `release.yml` of this repository in the environment `npm`, and only to stage a version. On GitHub, under Settings → Environments, that environment allows the branch `main` and nothing else. On npm, **Publishing access** asks for two-factor authentication and allows no tokens.

## A new name on npm

npm trusts a workflow only for a package that exists. For another package, a person first [stages a version without content](https://github.blog/changelog/2026-10-02-npm-staged-publishing-now-supports-creating-new-packages/), names this repository, the workflow `release.yml` and the environment `npm` under **Trusted Publisher**, and releases within [2 days](https://docs.npmjs.com/trusted-publishers). Then they reject the empty version. How it went for this package is in the history of this file.
