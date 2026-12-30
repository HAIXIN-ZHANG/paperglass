# Work on Paperglass

Needs Node 24.11 or later.

```bash
npm install
npx playwright install --only-shell chromium
npm run storybook   # http://localhost:6106
npm run check       # build, lint, types and tests
npm run try         # installs the packed package in an empty app
```

| Folder | What it holds |
| --- | --- |
| `packages/ui` | The package: tokens, components and their tests |
| `apps/storybook` | The documentation. Every story is also a test, and axe checks it |
| `docs/decisions` | Why things are the way they are |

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
3. The workflow **Release** checks everything again, installs the packed package in an empty app and sends the same file to npm. There it waits and nobody can install it yet.
4. Look at it under **Staged Packages** on npm and approve it with your second factor.
5. Publish the draft release on GitHub, which sets the tag.

A version on npm cannot be replaced. When one is broken, run `npm deprecate paperglass@<version> "<what is wrong>"` and release a patch.

No token for npm is stored on GitHub. npm trusts `release.yml` of this repository, and only to stage a version.
