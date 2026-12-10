# Publishing BlueTube to the Roku Streaming Store

This is the checklist for publishing BlueTube as a public app. Roku's own docs are the
source of truth and change over time:
[publishing guide](https://developer.roku.com/dev/docs/channel-publishing-guide),
[packaging](https://developer.roku.com/dev/docs/packaging-channels),
[certification criteria](https://developer.roku.com/dev/docs/certification).

Only the **app** (`bluetube-app`) is submitted. The library (`bluetube-lib`) is still
downloaded at startup from this repo's latest GitHub release, so library updates
ship without re-certification. Upstream Playlet passed certification with the same
architecture.

## 1. Developer account

1. Enroll at [developer.roku.com](https://developer.roku.com) and accept the
   distribution agreement.
2. In the Developer Dashboard, go to **Manage apps → Add app**, choose
   **Public app**, and name it `BlueTube`.

## 2. Signing key (one time)

Every update must be signed with the **same** key, so keep it safe.

1. Enable developer mode on a Roku that is linked to your developer account and
   online (packaging fails otherwise). Note its IP and dev password.
2. Open a telnet session to `<roku-ip>` port `8080` (PuTTY on Windows) and run
   `genkey`. Retype it if it says "Command not recognized".
3. Save the printed **Dev ID** and **password** in a password manager. Add the
   password to `.env` as `ROKU_SIGN_PASSWORD` (never commit it).
4. Keep a copy of every signed `.pkg`. A signed package plus its password restores
   the key on any device through **Utilities → Rekey** in the dev web installer.
   Signing an update with a different key makes users lose their saved data.

## 3. Sign the package (locally)

Signing is done by hand from a computer on the same network as the dev Roku. The
release workflow only builds and attaches the unsigned zips. It can't sign because
GitHub's runners can't reach a Roku on the home network, and no VPN is set up for that.

The Store package is the release's `bluetube-app.zip`, signed on the dev Roku. It
must come from a GitHub release (built by CI), not a local build: local builds keep
`package.json`'s version and have no commit hash.

Only sign and upload a new package when `bluetube-app/` changes. Features ship in
`bluetube-lib.zip`, which installed apps download from the latest GitHub release
at launch, so most releases need no Store update.

When the app does change:

1. Publish the GitHub release and wait for the **Release assets** workflow to
   attach `bluetube-app.zip`.
2. Turn on the dev Roku (developer mode, linked to the developer account) and run:

   ```bash
   npm run sign:store
   ```

3. Upload `store-packages/bluetube-app-<version>.pkg` in the Developer Dashboard
   (there is no publishing API). Back up the `.pkg` somewhere outside the repo too
   (see step 2.4).

`sign:store` finds the latest GitHub release, downloads its `bluetube-app.zip`,
sideloads it to the Roku (replacing the dev app), and signs it. It saves
`bluetube-app-<version>.pkg` plus the zip it signed (`bluetube-app-<version>.zip`)
to `store-packages/`. That folder is gitignored and kept out of `release/`, which
`npm run build:unsigned` deletes.

It reads these from `.env` (or the environment):

| Variable | Value |
| :-- | :-- |
| `ROKU_DEV_TARGET` | The dev Roku's IP address |
| `ROKU_DEVPASSWORD` | Its developer mode web password |
| `ROKU_SIGN_PASSWORD` | The `genkey` password |

Options: `--tag <tag>` signs an older release, `--zip <path>` signs a local zip,
`--host <ip>` overrides `ROKU_DEV_TARGET`, and `--force` replaces an existing
package for the same version (otherwise the script refuses).

Make sure a GitHub release with `bluetube-lib.zip` exists **before** submitting,
because reviewers' devices download the library from `/releases/latest`.

## 4. Store listing

| Field | Value |
| :-- | :-- |
| App name | `BlueTube` (30 characters max, must not contain "Roku") |
| App type | Video |
| Monetization | Free ("I will not be monetizing my app") |
| Do customers sign in? | No. Answering Yes marks BlueTube as an authenticated app, and static analysis then fails on Roku Pay rules (getUserData, Partner Payouts). Those rules ([RP 2.1](https://developer.roku.com/dev/docs/roku-pay-requirements)) cover "authenticated transactional apps (SVOD, TVOD, and other subscription services)"; BlueTube is free and has no accounts of its own. Optional YouTube sign-in (`yt.be/activate`) isn't required to watch anything; mention it and the dedicated test Google account in the reviewer notes instead. If a reviewer still flags it under criterion 2.2 (off-device sign-in), the fallback is hiding YouTube sign-in in the Store build. Upstream Playlet is on the Store with the same flow. |
| Category | Video / entertainment (pick the closest available) |
| Countries | Your choice. Start with your domestic region. |
| Made for kids | No |
| Minimum firmware | Pick the lowest version the dropdown offers (it only listed v15 and v16 in December 2026, so v15). The help text's per-format versions are minimums, not the option list. The field locks once the package is published. |
| Privacy URL | Public gist of [PRIVACY.md](../PRIVACY.md) |
| Terms URL | Public gist of [TERMS.md](../TERMS.md) |
| Support / learn more URL | <https://github.com/Kovee98/bluetube/issues> |
| Poster (540x405) | `bluetube-app/src/images/channel-poster_fhd.png` |
| Screenshots (up to 6, 1920x1080) | Sideload the dev build, set the Roku's **Control by mobile apps** to **Enabled**, then run `npm run screenshots:roku -- --store --channel <channelId>`. It captures each main screen into `docs/screenshots/roku/` and writes 1920x1080 PNG copies to `docs/screenshots/roku/store/` (upscaled if the device is HD). See [screenshots/README.md](./screenshots/README.md) |

The privacy policy and terms are published as public gists copied from
[PRIVACY.md](../PRIVACY.md) and [TERMS.md](../TERMS.md). When either file changes,
update its gist too so the Store links stay current.

Short description (on device, 300 characters max):

> Watch videos on your Roku with a fast, ad-free experience. Browse, search,
> subscribe and build playlists, cast from your phone, and control everything
> from your browser.

Long description (online, 1,500 characters max): reuse the short description and add
the feature list from the main README.

## 5. Pre-certification

- Run Roku's **Static Analysis** tool on the signed package and fix errors. To check
  a zip before signing, run the
  [CLI](https://devtools.web.roku.com/static-channel-analysis/sca-cmd.zip) (needs
  Java 25): `sca-cmd release/bluetube-app.zip`. The lib's `en_CA` locale warning and
  the "embedded library" info are expected.
- Check the [certification criteria](https://developer.roku.com/dev/docs/certification)
  on a real device:
  - App launches within 15 seconds and shows the splash and spinner.
  - **Back** from the home screen exits the app (with confirmation).
  - Deep linking works (`supports_input_launch=1`), for example
    `curl -d '' "http://<roku-ip>:8060/launch/dev?contentId=aqz-KE-bpKQ&mediaType=shortFormVideo"`.
    `contentId` is a YouTube video ID and plays immediately whatever the `mediaType`.
    In the dashboard's deep linking samples, submit only **shortFormVideo** with
    `aqz-KE-bpKQ` (Big Buck Bunny, Blender Foundation, 10:35). Don't add `movie` or
    `episode`: Roku requires those to resume from a saved bookmark, and BlueTube
    only seeks when the link includes a `timestamp`.
  - Playback, pause, seek, and trick play work. Captions toggle correctly.
  - No crashes when the network drops.
- Verify the home-screen poster and splash show the BlueTube artwork.

## 6. Beta, then submit

1. Optional: upload the `.pkg` as a **Beta app** first. Betas allow 20 users for
   120 days and are a good final smoke test on other people's devices.
2. In the public app, upload the `.pkg`, complete **Store assets**,
   **App profile**, **Monetization**, and **Listing setup**, then **Submit**.
3. Certification typically takes a few days to a few weeks. Fix any reported
   issues, bump the version, re-sign with the same key, and resubmit.

## Risks to consider before submitting

- **Content and trademarks:** BlueTube is an unofficial YouTube client. Roku may
  reject or later remove apps over content rights or naming. Don't use YouTube
  logos or the word "YouTube" in the app name or artwork. Make sure you have the
  rights to the name `BlueTube`.
- **Upstream services:** playback relies on the Playlet project's support server
  (disclosed in `PRIVACY.md`). If it goes away, playback breaks until it is
  replaced.
- **License:** BlueTube is AGPL-3.0. Keep upstream copyright notices and keep the
  source for every published build available (this repo and its tags).
