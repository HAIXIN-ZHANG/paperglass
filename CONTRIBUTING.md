# Contributing to Paperglass

Bug reports, suggestions and pull requests are welcome. For a new component or a change to the public API, please [open an issue](https://github.com/HAIXIN-ZHANG/paperglass/issues) first. Report vulnerabilities as described in the [security policy](SECURITY.md).

## Setup

Paperglass requires Node.js 24.11 or later.

```bash
npm install
npx playwright install --only-shell chromium webkit
npm run storybook
```

Storybook runs at `http://localhost:6106`. It loads components from the source and styles from the build, so run `npm run build` after changing a token or a recipe.

| Command | Purpose |
| --- | --- |
| `npm run check` | Builds the package and runs linting, type checks and tests in Chromium and WebKit |
| `npm run try` | Packs the package and installs it in an empty app |

| Folder | Contents |
| --- | --- |
| `packages/ui` | The package: tokens, components and their tests |
| `apps/storybook` | The documentation. Every story is also a test and is checked with axe |
| `docs/decisions` | Architecture decisions |

[AGENTS.md](AGENTS.md) describes the code conventions, the requirements for a finished component and the review guidelines.

Tests compare every token with the design (`packages/ui/tests/figma-variables.json`), verify contrast in all four themes, and fail when the CSS refers to a missing token. The CSS prefix is defined only in `packages/ui/src/prefix.ts`.

## Changesets

Every pull request that changes the package needs a changeset. Run `npx changeset`, choose the type of release, and describe the change for users of the library. Commit the generated file.

- `patch` for bug fixes.
- `minor` for new features. Before 1.0, also for breaking changes, with instructions on how to update.

If a change has no effect for users, run `npx changeset --empty`.

## Releasing

For maintainers:

1. Merges into `main` create or update the draft pull request **Release**, which contains the new version and the changelog.
2. Mark it **Ready for review** to start the checks, then merge it.
3. The **Release** workflow repeats the checks, tests the packed package and stages it on npm.
4. Review the version under **Staged Packages** on npm and approve it.
5. Publish the draft release on GitHub.

Complete one release before merging the next. Only the **Release** pull request may change the version. To change its content, merge the change into `main` first.

A published version cannot be replaced. If a version is broken, deprecate it with `npm deprecate` and release a patch.
