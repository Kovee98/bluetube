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

## 3. Build and sign the package

```bash
npm run build:unsigned        # builds release/bluetube-app.zip (and bluetube-lib.zip)
node tools/sign-package.js --out-file bluetube-app.zip --out-dir release --staging-dir build/bluetube-app
```

`sign-package.js` sideloads the ZIP to `ROKU_DEV_TARGET`, signs it with
`ROKU_SIGN_PASSWORD`, and downloads the signed `.pkg` into `release/`. It replaces
the dev app on that Roku. On Linux/macOS with `mksquashfs` installed,
`npm run build:prod` produces a smaller squashfs package instead.

Make sure a GitHub release with `bluetube-lib.zip` exists **before** submitting,
because reviewers' devices download the library from `/releases/latest`.

## 4. Store listing

| Field | Value |
| :-- | :-- |
| App name | `BlueTube` (30 characters max, must not contain "Roku") |
| App type | Video |
| Monetization | Free ("I will not be monetizing my app") |
| Do customers sign in? | No. Sign-in is optional, so no test account is required. |
| Category | Video / entertainment (pick the closest available) |
| Countries | Your choice. Start with your domestic region. |
| Made for kids | No |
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

- Run Roku's **Static Analysis** tool on the signed package and fix errors.
- Check the [certification criteria](https://developer.roku.com/dev/docs/certification)
  on a real device:
  - App launches within 15 seconds and shows the splash and spinner.
  - **Back** from the home screen exits the app (with confirmation).
  - Deep linking works (`supports_input_launch=1`), for example
    `curl -d '' "http://<roku-ip>:8060/launch/dev?contentId=<videoId>&mediaType=movie"`.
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
