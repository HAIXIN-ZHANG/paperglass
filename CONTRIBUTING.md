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
3. The workflow **Release** makes sure that this is a release and nothing else, checks everything again, installs the packed package in an empty app and sends the same file to npm. There it waits and nobody can install it yet.
4. Look at it under **Staged Packages** on npm: the version, the tag `latest`, and that it comes from this repository. Then approve it with your second factor.
5. Publish the draft release on GitHub, which sets the tag.

Finish one release before you merge the next.

Only the pull request that the workflow opened may change the version. It needs no changeset, and it fails when it brings anything along but versions, the changelog and the changesets it used up. It also fails when the version is not the one the changesets ask for, or when it leaves one of them behind. To change something, merge that into `main` first. After any other change of the version, **Release** fails and sends nothing.

A version on npm cannot be replaced. When one is broken, run `npm deprecate paperglass@<version> "<what is wrong>"` and release a patch.

No token for npm is stored on GitHub. npm trusts `release.yml` of this repository, and only to stage a version.

## The first release

npm can only trust a workflow for a package that exists. So a person makes the name exist, once, before the first release is merged. This needs an account on npm with two-factor authentication, Node 22.14 and npm 11.15 or later.

1. **On GitHub**, under Settings → Environments, make the environment `npm`. Under **Deployment branches and tags** choose **Selected branches and tags** and add the branch `main`, and no tag. When it is missing, GitHub makes one without any protection.
2. **Stage a placeholder** from an empty folder outside this repository, after `npm login`. Its `package.json` has the name `paperglass`, the version `0.0.0-placeholder` and the same `repository` as `packages/ui/package.json`. Run `npx npm@11.21.3 stage publish --access public --tag placeholder`. npm then shows a version `0.0.0-stage` of its own, without any content.
3. **Leave the placeholder where it is.** Do not approve it, or it is public for good. Do not reject it either: another project lost the name and the settings that way.
4. **On npm**, in the settings of the package under **Trusted Publisher**, choose GitHub Actions with the user `HAIXIN-ZHANG`, the repository `paperglass`, the workflow `release.yml` and the environment `npm`. Leave **Allow npm publish** and **Allow npm dist-tag** off. This ends after 2 days unless a version has been published by then, so do the rest on the same day.
5. **Release** as above, up to the approval.
6. When that version is public, reject the placeholder, and under **Publishing access** choose **Require two-factor authentication and disallow tokens**.

npm says that a package made by staging [can be given a trusted publisher](https://github.blog/changelog/2026-10-02-npm-staged-publishing-now-supports-creating-new-packages/), and that a new one [ends after 2 days](https://docs.npmjs.com/trusted-publishers). That the placeholder has to stay is [what another project found](https://github.com/inferal-oss/semblance/issues/702), and not in the documentation.
