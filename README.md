<!-- markdownlint-disable MD033 MD041 -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="bluetube-app/src/images/vector/logo-dark.svg"/>
    <img src="bluetube-app/src/images/vector/logo-light.svg" alt="BlueTube Logo" width="480"/>
  </picture>
  <br/><br/>
  <a href="https://github.com/Kovee98/bluetube/actions/workflows/release-assets.yml">
    <img alt="Build Status" src="https://img.shields.io/github/actions/workflow/status/Kovee98/bluetube/release-assets.yml"/>
  </a>
  <a href="https://github.com/Kovee98/bluetube/releases">
    <img alt="Current Release" src="https://img.shields.io/github/release/Kovee98/bluetube.svg"/>
  </a>
  <a href="/LICENSE">
    <img alt="AGPL-3.0 license" src="https://img.shields.io/github/license/Kovee98/bluetube.svg"/>
  </a>
</p>

# BlueTube

BlueTube is an ad-free, unofficial YouTube client for Roku. It is not affiliated
with YouTube or Google.

## Features

- 🔥 No ads
- 🙋 YouTube and [Invidious](https://invidious.io/) accounts, with separate
  profiles per person
- 📺 **Subscriptions**: a combined **All** feed or one channel at a time. Blue
  dots mark channels with unseen uploads, and video cards show resume progress
  when watch history is available. Recently watched channels appear first;
  channels with no known watch history appear alphabetically at the bottom.
- **Shorts**: pick a Short on Home to automatically play the rest of the row in
  order. Press **Down**/**Up** for the next/previous Short; OK, Play/Pause,
  Left/Right, and FF/RW work as usual. Turn on **Loop Shorts** in Settings to
  replay each Short instead. The row is hidden when **Disable Shorts** is on.
- 📚 **Library**: your account's watch history, Watch later, playlists, and
  liked videos (Watch later and liked videos need a YouTube profile)
- 👍 **Like** videos from the player; likes are saved to your YouTube account
- ⭐ Press **\*** on a video for options like **Save to Watch later** or **Save
  to playlist**. In your own playlists and Watch later you can also remove
  videos or reorder them with **Move video** (YouTube profiles). Hold **\*** to
  open the queue.
- 💬 Comments in the player
- ⚔️ [SponsorBlock](https://sponsor.ajay.app/) integration to skip sponsored and
  other unwanted segments
- 🛡️ Optional Invidious backend for extra privacy
- 📱 Browse, search, and cast from your phone using the YouTube app or the
  browser companion
- 🔮 Picture-in-picture and a playback queue

On Roku, press **Up** to reveal the playback controls and **Up** again to focus
the button row: captions, comments, play/pause, like, and picture-in-picture.
Comments open in a panel on the right while the video keeps playing; scroll with
**Up**/**Down** and close it with **Back**.

### Cast from phone

Open the **Remote** tab in BlueTube, then either:

- scan the QR code with your phone and use the browser companion,
- connect from the YouTube app on the same Wi-Fi network, or
- use **Link with TV code**.

## Screenshots

On Roku (captured on a 1080p Roku TV):

| Home | Channel view |
| --- | --- |
| ![BlueTube home screen on Roku with the navigation bar and subscription feed](docs/screenshots/roku/home.jpg) | ![BlueTube channel view on Roku showing the Blender channel](docs/screenshots/roku/channel.jpg) |

The browser screenshots use demo data.

| All subscriptions: new-upload dots and watch progress | Channel view: videos from just one subscription |
| --- | --- |
| ![BlueTube subscriptions with a combined feed, blue dots, and watch progress](docs/screenshots/bluetube-subscriptions.png) | ![BlueTube subscriptions filtered to Trail Journal](docs/screenshots/bluetube-subscription-channel.png) |

| Splash screen | SponsorBlock settings in the browser companion |
| --- | --- |
| ![BlueTube splash screen with a blue play icon and wordmark](bluetube-app/src/images/splash-screen_fhd.jpg) | ![SponsorBlock settings for enabling skips, notifications, and categories](docs/screenshots/bluetube-sponsorblock.png) |

| Search from your phone | Bookmarks and playlists |
| --- | --- |
| ![BlueTube browser companion search results](docs/screenshots/webapp-search.png) | ![Saved bookmarks and playlists in the browser companion](docs/screenshots/webapp-bookmarks.png) |

| Phone remote | Cast a video to your Roku |
| --- | --- |
| ![Phone remote for controlling BlueTube on Roku](docs/screenshots/webapp-remote.png) | ![Phone browser controls for casting a video to Roku](docs/screenshots/webapp-cast.png) |

See the [full screenshot gallery](./docs/screenshots/README.md) for more views.

## Installation

BlueTube is available in the
[Roku Channel Store](https://channelstore.roku.com/details/a9af41503e70bfe1ad7d52c665be8a5c:95d72a8846be19ff0a89a54a58823944/bluetube).
Open the listing and select **Add app**, or on your Roku go to **Streaming
Store** (or **Search**), search for **BlueTube**, and add it from there.

BlueTube keeps itself up to date by loading its newest library from GitHub
releases, so you get fixes without waiting for a Store update. Roku updates the
app itself automatically.

### Sideloading

To try changes before they reach the Store, you can sideload the app instead:

1. On your Roku remote, press **Home** three times, **Up** twice, then
   **Right, Left, Right, Left, Right** to open Developer Settings.
2. Enable the installer, accept the license, and set a web server password.
   The Roku restarts and shows its IP address.
3. Download `bluetube-app.zip` from the
   [latest release](https://github.com/Kovee98/bluetube/releases/latest).
4. In a browser on the same network, open `http://<roku-ip>`, sign in as
   `rokudev` with the password from step 2, and upload the zip.

A Roku can only have one sideloaded app at a time; installing another replaces
it. The sideloaded app is separate from the Store app, with its own settings and
profiles. Reinstall the app package only when a release says the app shell
changed. See the [distribution notes](./docs/README.md#bluetube-branding-and-roku-distribution)
for details.

## Privacy

BlueTube shows no ads. It can send anonymous error reports to help fix crashes;
you can turn this off in Settings. See [PRIVACY.md](./PRIVACY.md).

## Development

See the [developer documentation](./docs/README.md).

## License

BlueTube is licensed under the [AGPL-3.0](./LICENSE).

## Disclaimer

BlueTube does not host or distribute any content. It is a TV frontend for other
services, such as YouTube and [Invidious](https://github.com/iv-org/invidious).
All trademarks mentioned in this repository belong to their respective owners
and are used for identification only; their use does not imply endorsement,
affiliation, or sponsorship.

<!-- markdownlint-configure-file {"MD024": { "siblings_only": true } } -->