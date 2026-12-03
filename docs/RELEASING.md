<!-- markdownlint-disable MD036 -->

# Releasing

The release process for BlueTube is very simple, since most of the work is automated.
The automation makes `canary` releases.

```makefile
canary release + QA = stable version
```

These are mostly the steps when releasing a new version:

## BlueTube lib

- Use the [Release trigger](https://github.com/Kovee98/bluetube/actions/workflows/release-trigger.yml) to trigger a release
  - Run workflow from **main** branch
  - Set the new version in the format X.Y.Z
- Wait for the PR to be created
- Inspect PR, wait for CI and merge
- Wait for CI on main branch to create the `canary` release
- Edit [`canary`](https://github.com/Kovee98/bluetube/releases/tag/canary) release
  - Tag: `v$VERSION`
  - Title: `v$VERSION`
  - Body: the content from CHANGELOG.md for this version
    - This should be already included, just remove the notes about testing the canary release
  - Uncheck `Set as a pre-release`
  - Check `Set as the latest release`
  - Click `update release`

**The newest BlueTube lib is now LIVE**

## BlueTube

For Roku Streaming Store releases, see [PUBLISHING.md](./PUBLISHING.md).
