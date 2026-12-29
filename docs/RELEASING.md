<!-- markdownlint-disable MD036 -->

# Releasing

```makefile
pre-release + QA = stable version
```

## Pre-release (test Roku only)

- Push to `dev`. The [Pre-release](https://github.com/Kovee98/bluetube/actions/workflows/prerelease.yml) workflow replaces the [`pre-release`](https://github.com/Kovee98/bluetube/releases/tag/pre-release) GitHub prerelease.
- On the test Roku, set web Settings → Developer → **BlueTube Library version** to **Pre-release** and click **Apply**.
- Store installs are unaffected: they load the latest stable release.

## Stable (all Rokus)

- Move the `## [Unreleased]` notes in CHANGELOG.md under `## [X.Y.Z] - YYYY-MM-DD` and push to `dev`.
- Create a GitHub release targeting `dev` with tag and title `X.Y.Z` (no `v`), body from CHANGELOG.md.
  - Leave **Set as a pre-release** unchecked; check **Set as the latest release**.
- The [Release assets](https://github.com/Kovee98/bluetube/actions/workflows/release-assets.yml) workflow attaches the packages a few minutes later.

**The newest BlueTube lib is now LIVE**

## BlueTube

For Roku Streaming Store releases, see [PUBLISHING.md](./PUBLISHING.md).
