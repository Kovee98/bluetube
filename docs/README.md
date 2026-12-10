# BlueTube documentation

Internal package names, identifiers, and some architecture notes below use the
legacy `Playlet` naming.

## BlueTube branding and Roku distribution

The app's display name is **BlueTube** and its accent is **#3EA6FF**. Original
play-button/wordmark SVGs live in the app's `src/images/vector`, the library's
`src/images`, and the web app's `src/assets`. They are not YouTube logos.
Run `npm run convert-images` after changing the Roku SVGs to regenerate the posters,
splash screens, and library PNGs. The converter uses Chrome by default; set
`PUPPETEER_EXECUTABLE_PATH` to an installed Chromium/Edge executable if necessary.
The web favicon uses `bluetube-web/public/favicon.svg`.
The Roku navigation shows the standalone icon when collapsed and only the full
BlueTube logo/wordmark when expanded, so the two logo images never overlap.

The GitHub repository is now `Kovee98/bluetube`, and the source folders are
`bluetube-app`, `bluetube-lib`, and `bluetube-web`, and releases publish
`bluetube-app.zip` and `bluetube-lib.zip`. The npm package names, `PlayletLib`
component namespace, registry sections, API routes, and storage identifiers
intentionally remain unchanged. Launch and update URLs use the new repository;
saved release URLs for `Kovee98/playlet` and `iBicha/playlet` are migrated on startup
by the updated app. Saved `latest` and `canary` URLs also move from `playlet-lib.*`
to `bluetube-lib.*`. URLs pinned to a release from before the rename (which only
contain `playlet-lib.*`) are cleared on startup, so the app falls back to the
default `bluetube-lib.*` URLs. Releases only publish `bluetube-lib.*`; an app
installed before the rename must be sideloaded again with the current `bluetube-app.zip`.
Existing profiles and settings remain compatible. Do not globally replace internal
`Playlet` identifiers. Sideload the updated app ZIP once to replace the launch URLs
embedded in the installed app; older app packages still rely on GitHub redirects.

Publish a release through the existing release-assets workflow. Downloading only the
new library cannot change the installed app manifest/artwork (home-screen name,
poster, splash). Store users get app shell changes once a newly signed package is
published in the Store; sideloaded installs need the new **app ZIP** sideloaded once.
Back up important settings first; replacing the development app can affect its
stored data.

### Distribution options

BlueTube is published in the
[Roku Channel Store](https://channelstore.roku.com/details/a9af41503e70bfe1ad7d52c665be8a5c:95d72a8846be19ff0a89a54a58823944/bluetube);
that is the recommended install.

- **Sideloading:** one development app per Roku. Installing another replaces the
  current development app. It is not a permanent distribution guarantee. Useful for
  testing a release before it reaches the Store.
- **Beta:** upload a signed `.pkg` through Roku's Developer Dashboard and share its
  access code. Roku currently limits each beta to **20 users and 120 days**;
  expiration disables it for installed users. This is for testing, not permanent
  private distribution.
- **Public Streaming Store (current):** enroll with Roku, package/sign the app using your
  developer key, supply listing artwork, descriptions, privacy/support information,
  run Roku's pre-certification checks, and submit for certification/review.
  Keep the signing key/password safe for future updates. The sideload ZIPs produced
  by our workflow are **not** signed Store submission packages; signing is done
  locally with `npm run sign:store` on the dev Roku.
  See [PUBLISHING.md](./PUBLISHING.md) for the step-by-step checklist, listing copy,
  and artwork.

The Store listing avoids the single-development-app slot, but Roku may still remove
apps that do not comply, and each Store update goes through review again: content
authorization, third-party service terms, and name/logo rights are checked against
Roku's current rules.
The AGPL license permits covered source reuse subject to its obligations; it does
not grant YouTube content or trademark rights. Preserve upstream copyright/license
notices and provide the corresponding source as required.

See Roku's [publishing guide](https://developer.roku.com/dev/docs/channel-publishing-guide),
[packaging guide](https://developer.roku.com/dev/docs/packaging-channels), and
[certification criteria](https://developer.roku.com/dev/docs/certification).

## Development reference

This document contains various kinds of information related to BlueTube development. It's a bit of a [brain dump](https://en.wiktionary.org/wiki/brain_dump) that I tried to keep structured.

- [Environment setup](#environment-setup)
  - [Project setup](#project-setup)
  - [Roku Developer mode](#roku-developer-mode)
  - [Setting up Visual Studio Code](#setting-up-visual-studio-code)
- [Tools](#tools)
  - [BrightScript Language Extension for VS Code](#brightscript-language-extension-for-vs-code)
  - [RALE (Roku Advanced Layout Editor)](#rale-roku-advanced-layout-editor)
  - [BrighterScript](#brighterscript)
  - [BrighterScript Linter/Formatter](#brighterscript-linterformatter)
  - [BrighterScript Plugins](#brighterscript-plugins)
- [BlueTube App](#bluetube-app)
  - [Why separate between BlueTube and BlueTube Lib?](#why-separate-between-bluetube-and-bluetube-lib)
- [BlueTube Lib](#bluetube-lib)
  - [WebServer](#webserver)
    - [Debug endpoints](#debug-endpoints)
  - [Releases from Github](#releases-from-github)
  - [Dev library hosted by VS Code Extension](#dev-library-hosted-by-vs-code-extension)
  - [Feature flags](#feature-flags)
  - [User preferences](#user-preferences)
  - [Home page layout](#home-page-layout)
- [Testing](#testing)
- [BlueTube Web App](#bluetube-web-app)
  - [Svelte development](#svelte-development)
  - [Tailwind/Daisy UI](#tailwinddaisy-ui)
  - [API calls](#api-calls)
    - [API calls (proxy authenticated)](#api-calls-proxy-authenticated)
  - [Developer settings](#developer-settings)
    - [In case of a softlock](#in-case-of-a-softlock)
- [CI/CD](#cicd)
  - [Release assets (fork)](#release-assets-fork)
  - [Scheduled maintenance](#scheduled-maintenance)

## Environment setup

### Project setup

```bash
git clone https://github.com/Kovee98/bluetube.git
cd bluetube
npm install
```

### Roku Developer mode

To develop Roku applications, you need to enable Developer mode on your Roku device.
Using your Roku remote, enter the following sequence:

<!-- markdownlint-disable-next-line -->
<img src="https://image.roku.com/ZHZscHItMTc2/dev-startup1.png" alt="DevSequence" width="350"/>

For full instructions, see [Activating developer mode](https://developer.roku.com/en-ca/docs/developer-program/getting-started/developer-setup.md) (if the link does not work, try refreshing or opening in private navigation)

Make sure to remember the password you set during this step, you will need it later.

### Setting up Visual Studio Code

Visual Studio Code is pretty much necessary for development.

> apologies if this is not your favorite IDE. Please do [share](https://github.com/Kovee98/bluetube/issues/new?title=I%20don%27t%20like%20VS%20Code) if you feel this should not be a requirement.

Once you have it installed, you probably want to install the recommened plugins for this project, such as [BrightScript Language extension for VSCode](https://marketplace.visualstudio.com/items?itemName=RokuCommunity.brightscript) and [Svelte for VS Code](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode)

Next, create a file `.env` containing the following:

```makefile
ROKU_DEV_TARGET=INSERT_IP_HERE
ROKU_DEVPASSWORD=INSERT_PASSWORD_HERE
```

Where `ROKU_DEV_TARGET` is the local ip address of your Roku device, and `ROKU_DEVPASSWORD` is the developer password from [Roku Developer mode](#roku-developer-mode).

Now from VS Code, press the Play button with the target `BlueTube (dev)` selected. This should build and run BlueTube on your device in dev mode.

## Tools

### BrightScript Language Extension for VS Code

The [BrightScript Language extension for VSCode](https://marketplace.visualstudio.com/items?itemName=RokuCommunity.brightscript) includes many useful tools for development and debugging. Includes things like

- Sending commands to the App
  - Like getting the focused node, inspecting values, etc
- SceneGraph inspector
  - Allows you to see the hiearchy of the scene, and even modify elements at runtime. Useful for quick tweaks or adjusting UI.
- Roku Registry
  - Allows you to inspect the content of the [Registry](https://developer.roku.com/en-ca/docs/references/brightscript/components/roregistry.md)

BlueTube is configured to have all these features available when run in debug mode.

### RALE (Roku Advanced Layout Editor)

[The Roku Advanced Layout Editor, aka RALE](https://devtools.web.roku.com/roku-advanced-layout-editor/), is a tool that provides a hierarchical view of the node tree in a Roku Scene Graph channel.
It's a standalone application that you can optionally install.

It's sometimes useful when designing UI and inspecting values of nodes.

Well, if you do happen to use it, BlueTube is configured to connect to RALE.

### BrighterScript

[BrighterScript](https://github.com/rokucommunity/brighterscript) is a community driven programming language that compiles to BrightScript and has [useful features](https://github.com/rokucommunity/BrighterScript/blob/master/docs/readme.md). BlueTube uses BrighterScript features a lot across the code base, and even implements a few of BrighterScript plugins.

### BrighterScript Linter/Formatter

BlueTube uses [bslint](https://github.com/rokucommunity/bslint) and [brighterscript-formatter](https://github.com/rokucommunity/brighterscript-formatter).

You can use these commands to lint/format BlueTube code:

```bash
npm run format
npm run format:fix
npm run lint
npm run lint:fix
```

### BrighterScript Plugins

See [BlueTube Brighterscript Plugins](./plugins.md)

## BlueTube App

BlueTube is split into two parts: `BlueTube App` and `BlueTube Lib`.

`BlueTube App` is a regular Roku app, that uses a [ComponentLibrary](https://developer.roku.com/en-ca/docs/references/scenegraph/control-nodes/componentlibrary.md) to load the rest of the app from [BlueTube Lib](#bluetube-lib).

In a way, `BlueTube App` is a thin loader, while most of the logic lives in [BlueTube Lib](#bluetube-lib).

`BlueTube App` is responsible for a few things:

- Load `BlueTube Lib`
  - By default, it tries to load the latest version from Github
  - If that fails (for example, if Github was down), it fallsback to loading an embedded copy of BlueTube Lib
    - `if Github was down` -> yes, this has happened in the past, and it did not stop the app from working.
  - In dev mode, it loads BlueTube lib that's being served by [BrightScript Language Extension for VS Code](#brightscript-language-extension-for-vs-code)
  - Once loaded, BlueTube loads the `MainScene` from BlueTube Lib
- Pass Launch parameters and Input parameters to BlueTube Lib
- Show a loading screen and wait for BlueTube Lib to hide it

That's pretty much it.

### Why separate between BlueTube and BlueTube Lib?

There are a few reasons we made this separation:

- BlueTube relies on [Invidious](https://github.com/iv-org/invidious). Invidious tries to keep up with YouTube making changes to their platform, but sometimes, a breaking change happens that requires BlueTube to react quickly. Releasing through the Roku Channel store can take days, or a week. During this time, BlueTube would be not functional, and that's not acceptable.
- The ability to roll back: Sometimes an app breaking bug gets released. Allowing users to choose a seperate version is a flexible way to keep things working. For example, it's possible to choose a different verrsion from the developer settings in the web app.
- It is simply easier to release: Releasing BlueTube Lib on Github, and everyone receives the latest version immediately, is very convenient and less of a hassle, than going through the Roku Channel store.
  - I've had instances where I was trying to pass the certfication for Playlet (the upstream app) to publish it. One of the criterias is to pass a some automated tests. But the tests were failing because their system could not connect to their Roku test devices (connection keeps timing out). My only option was to keep trying over and over until it worked.
  - It might sound that BlueTube Lib is just a workaround for the Roku Channel release process. But phrased differently, Roku Channel release process is not good enough of what we need for BlueTube.
- Canary builds: The latest version of BlueTube can be tested as soon as it lands in the main branch. This is a great way to test newer features in production, without affecting the stability of the released version. Roku has the concept of "beta" channels, but they are more cumbersome.
- Enable forks. If for some reason someone wanted to use a fork of BlueTube (for example, another folk had other features or bug fixes that this repo doesn't), they don't need to publish a complete new app. The url to load playlet is configurable, and can be changed through a simple web api. Allowing and enabling forks is what makes FOSS thrive.

## BlueTube Lib

`BlueTube Lib` is a [ComponentLibrary](https://developer.roku.com/en-ca/docs/references/scenegraph/control-nodes/componentlibrary.md) that gets loaded by [BlueTube App](#bluetube-app). It containes pretty much all the logic needed to run the app.

### WebServer

BlueTube lib comes equipped with a web server that runs on port 8888 when the app starts. This server enables:

- The communication between BlueTube and [BlueTube Web App](#bluetube-web-app)
  - Through http calls, and even through web sockets for real time events
  - Allows remotely casting videos, change preferences, etc.
- Authentication using Invidious

The web server runs on a continuously running [Task](https://developer.roku.com/en-ca/docs/references/scenegraph/control-nodes/task.md) and uses a middeware system to manage routes, serve static files, [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS), and more.

Please note: while we would like to keep the API stable as much as possible, BlueTube can't reasonbly maintain multiple versions of the API like traditional web apis, because it adds complexity and maintainablity burden on an app the runs in constrained environment. In short, we'll try not to break the API, but we might from time to time.

#### Debug endpoints

Additionally, the web server exposes Web APIs in debug mode to help with debugging. To name a few examples:

- `/debug/pkg` to inspect files under BlueTube App
- `/debug/libpkg` to inspect files under BlueTube Lib
- `/debug/tmp` and `/debug/cachefs` to inspect files in temporary and cache

These are useful to see if the files and caching are working as expected.

### Releases from Github

Since Component Libraries are simply zip/squashfs files hosted at some HTTPS endpoint, GitHub releases are used to host and deliver BlueTube Lib to users. This fork loads `https://github.com/Kovee98/bluetube/releases/latest/download/bluetube-lib.squashfs.pkg` by default, then tries `bluetube-lib.zip` from the same release before falling back to the embedded library.
Squashfs files are faster to load, but they require signing. Zip files can be used without signing if they are served from an HTTPS endpoint.

The update checker and web library-version picker also use `Kovee98/bluetube`.
Previously saved upstream and old-fork release URLs are migrated to the renamed
repository while preserving their tag and asset; unrelated custom URLs are
unchanged. If a pinned tag is not published in the fork, reset **BlueTube Library version** to **Latest (default)**
in web Settings.

Remote loading requires a public, non-prerelease GitHub release with
`bluetube-lib.zip` (and optionally the signed `bluetube-lib.squashfs.pkg`) attached.
Publishing a release attaches these automatically; see
[Release assets (fork)](#release-assets-fork).
Pushing source code alone does not publish these assets, and the existing Canary
workflow creates a prerelease that GitHub's `/releases/latest` URL does not select.
Development builds continue to use the local library server and embedded fallback,
not GitHub releases. Rebuild and redeploy the app shell to change its default URLs.

### Dev library hosted by VS Code Extension

When in debug mode, BlueTube lib is packaged and served locally on port 8086, and BlueTube app would use it instead of the BlueTube lib from Github. This is an important detail, because once you stop debugging in VS Code, the dev app on your Roku TV won't function anymore, with an error:

> Could not load BlueTube component library from any of the following urls:
>
> - \[debug\] http://192.168.1.x:8086/bluetube-lib.zip <!-- markdownlint-disable-line -->
>   Please restart BlueTube.
>   If the problem persist, contact BlueTube authors.

### Feature flags

BlueTube uses [bs_const](https://developer.roku.com/en-ca/docs/references/brightscript/language/conditional-compilation.md#manifest-constant) to define feature flags. The flags are usually for features that introduce a downside, or require further refinement.

### User preferences

BlueTube uses a json file that lists user preferences. It should be under [bluetube-lib/src/config/preferences.json5](/bluetube-lib/src/config/preferences.json5)
This file defines the kind of preferences that users can change, such as autoplay, preferred quality, and so on.

This file is parsed at runtime and UI for the settings is generated. The same mechanism is used for BlueTube and the Web App.

Additionally, the web server exposes the settings under `/api/preferences`, which can enable importing/exporting user preferences.

### Home page layout

When BlueTube starts, it shows a video feed on the screen. Subscription, Trending videos, and so on.

The layout is defined under [bluetube-lib/src/config/default_home_layout.yaml](/bluetube-lib/src/config/default_home_layout.yaml).

This could allow users to define custom layouts, so they can see what they find relevant in the home page. This can include Subscription, Trending, Popular videos, Search per keywords, or Playlists.

Additionally each feed has information on how it is fetched. For now, only Invidious can be data source, but other systems should be configured in the same way.

Invidious API definitions are defined under [bluetube-lib/src/config/invidious_video_api.yaml](/bluetube-lib/src/config/invidious_video_api.yaml), and BlueTube parses these at runtime and make the right API calls to fetch the data.

Finally, this layout system is what allows both the BrightScript app and the Web app to display the same homepage.

### Subscriptions tab

The Roku sidebar and web companion navigation include a dedicated **Subscriptions**
tab. It shows the selected profile's subscription video feed, independently of
which sections are enabled on Home. Videos use the existing playback, queue,
channel, and bookmark actions. Unlike Home's horizontal rows, Subscriptions uses
a three-column, vertically scrolling grid on Roku and a responsive video grid on
the web. A second sidebar, between the main navigation and the video grid, lists
**All** followed by the selected profile's subscribed channels with their logos.
Channels are ordered by when you last watched them, most recent at the top, so the
channels you follow most closely are always a short scroll away. The order comes from
the last few pages of YouTube watch history and is remembered per profile; playing a
video from a channel moves it to the top right away. Channels you have not watched
recently follow, ordered by most recent upload, and channels without uploads appear at the bottom.
Upload dates come from YouTube's public channel feeds and are cached for five
minutes. On Roku, the channel list appears right away using the last known upload
dates (remembered per profile across restarts); fresh dates load in the background,
then the dots update and the list re-sorts (unless you are browsing it at that moment).
On the web, the first load may take longer for accounts with many subscriptions.
If a date cannot be checked, that channel keeps its last known date (or appears after
the other unwatched channels)
and a warning offers a retry.
Focus a channel with the Roku remote (or hover, focus, or click it on the web) to show that
channel's uploads, newest first. **All** restores the combined subscription feed, sorted
by upload time (for YouTube accounts the time is estimated from "3 hours ago"-style text,
English only; videos without a readable time keep their place in YouTube's order);
videos repeated across pages are shown once. Shorts are left out of the YouTube
subscription feed, regardless of the "Disable Shorts" preference.
Moving down the grid loads more videos; the web also offers **Load more**.

A blue dot next to a channel marks uploads you have not seen yet. Selecting the channel
does not clear it; the dot stays until you have focused (or hovered on the web) each of
its new videos in the grid, either in the channel's own feed or in **All**. New Shorts,
which the grid leaves out, don't keep the dot lit once the channel's feed has loaded.
If the channel's recent uploads could not be checked, focusing any of its videos clears
the dot. Seen state is stored per profile and
per device (Roku registry, browser local storage). The first time the tab loads,
nothing is marked as new. Channel feeds are fetched without the account, so their
red watch-progress bars come from the profile's recent watch history instead.
Watch history loads alongside the channel list, so it never delays it. The list first
uses the previous watch order, then re-sorts when fresh history arrives (unless you
are browsing the list at that moment). History is reloaded at most every ten minutes.

To make switching channels instant, loaded channel feeds are cached for ten minutes
(or until that channel uploads something newer), and the first page of the channels
next to the selected one is preloaded in the background, including thumbnails.
Scrolling further down a channel still loads more videos on demand.

Sign in or activate a profile through Profiles first. YouTube sign-in must be
completed on the Roku; Invidious profiles use their configured server. Use
**Refresh** to clear the cache and fetch the channel list, watch history, and current
feed again after subscribing to a channel. Returning to the tab also reloads the
channel list. On Roku, Right moves from
the channel list into the video grid; Left at the grid's first column returns
to the channel list, and another Left returns to the main navigation.

To smoke-test, check the tab signed out, signed in, after switching profiles, and
with an expired session. Verify the sidebar includes channels even when they have
no recent uploads, logos have a fallback when unavailable, and recently watched channels
are listed first (playing a video from another channel moves it to the top). Focus two
different channels, check newest-first ordering and pagination within each channel, then
return to All. Check that a channel with a new upload keeps its dot while the channel is
selected and clears it only after its new videos are focused, that partly watched videos show a progress bar
in channel feeds, and that moving back to a neighboring channel shows its videos immediately.
Verify playback/queue actions, refresh
after a subscription change, and disable Subscriptions in Home's layout to confirm
the dedicated tab remains available.

## Testing

BlueTube uses [Rooibos](https://github.com/georgejecook/rooibos) for testing.

Files following the pattern `*.spec.bs` are considered test files and are only included in test builds.
Additionally, sometimes tests require additional setup (creating test components with multiple files). In this case, they can all be placed in a folder named `tests`. Any `tests` folder will only be included in test builds.

Running the tests for both `bluetube-app` and `bluetube-lib` can be done with a single command:

```bash
npm run test
```

Which will build the test app, deploy, run tests and parse the output for results.

Tests do not cover a lot right now, but at least there's a testing setup in place.

## BlueTube Web App

BlueTube comes with a web app built with [Svelte](https://svelte.dev/). The web app can be used to browse videos, search, cast videos to TV, and even change preferences.

The web app gets served using the BlueTube web server. It also interacts with the web APIs from the web server.
It's important to note that if BlueTube is not ON (on your Roku device) or the TV is in screen saver mode, then the web app can't be used.

When BlueTube gets built, several steps happen:

1. The web app gets kicked off first. The web app artifacts gets written to `bluetube-lib/src/www`
1. BlueTube lib gets built second. As part of the build pipeline, a copy of `bluetube-lib.zip` is made under `bluetube-app/src/lib/bluetube-lib.zip`
1. Finally, BlueTube app is built.

### Svelte development

The web app uses [Svelte](https://svelte.dev/), [Vite](https://vitejs.dev/) and [Typescript](https://www.typescriptlang.org/) primarily. It currently does not use [SvelteKit](https://kit.svelte.dev/), since it doesn't need some of the more advanced features that SvelteKit offers, such as routing or server-side rendering (SSR)

Since modifying the web app code requires building all three projects (BlueTube, BlueTube lib, and BlueTube web app) this makes the iteration speed very slow, and we lose the benefits of web development, such as hot reloads.

For that reason, the recommended iteration when working on the web app is:

1. Start `BlueTube (dev)` (by selecting `BlueTube (dev)` and pressing Play in VS Code)
1. Once BlueTube starts, switch to `BlueTube Web (dev)` and press play. Do not stop `BlueTube (dev)`
1. The web app should start in the browser

You will notice that the browser tab that just opened shows an url like `http://192.168.1.X:5173/?host=192.168.1.Y:8888`

This is because the web app will be served from Vite, while API calls to the BlueTube will be done to the BlueTube lib webserver.

For debugging, choose the compound target `BlueTube Web (Debug)`.

### Tailwind/Daisy UI

The BlueTube web app uses [Tailwind CSS](https://tailwindcss.com/) as its base styling library. Additionally, it uses [DaisyUI](https://daisyui.com/) as it offers a versatile set of components, and has built-in supports for themes.

### API calls

The BlueTube web app communicates with the BlueTube Roku app using web APIs. The web app also uses Invidious apis documented at [https://docs.invidious.io/api](https://docs.invidious.io/api)

#### API calls (proxy authenticated)

When making authenticated calls to Invidious (for example to fetch the user Subscription feed) the Bearer token is needed.

In this case specifically, the web server acts as a proxy between Invidious and the web app. This is for a few reasons:

- CORS: Bearer token can't go through to Invidious from the web app (due to missing `Access-Control-Allow-Credentials` header)
- The web server is not secure: it's not on HTTPS
- It's best if the Invidious access token would not be served to the web app, and remain on the Roku device

For API calls that don't require authentication, the web app fetches data from Invidious directly.

### Developer settings

The developer settings are found at the buttom of the settings page.

One setting that is only available in the web app is `BlueTube Library version`. It allows you to point to a different Github release other than the default `latest`.

This is mostly useful to QA the `canary` release (see [Canary release](https://en.wikipedia.org/wiki/Feature_toggle#Canary_release)) in a "production" setting before making it available to all users as the official "latest" version.

#### In case of a softlock

If the dev menu is used to load a custom BlueTube lib url, but you couldn't revert back:

```bash
curl -d '' "http://$ROKU_DEV_TARGET:8060/launch/693751?clearPlayletLibUrls=true"
```

This will remove the custom lib, and revert to using default (latest release from Github).

If you need to clear all the data from the registry, use

```bash
curl -d '' "http://$ROKU_DEV_TARGET:8060/launch/693751?clearRegistry=true"
```

## CI/CD

On pull requests, a Github action will run `lint:fix` and `format:fix` and push changes to the PR branch, to keep things tidy.

When merged to main branch, a Github action will build BlueTube, run static analysis using Roku's [Static Channel Analysis tool](https://devtools.web.roku.com/#static-channel-analysis-tool), and release a new version tagged `canary`, with the build artifacts attached, and changelog included.

Existing `canary` release will be removed before creating a new one.

This makes [Releasing](./RELEASING.md) simpler.

### Release assets (fork)

Publishing a GitHub release in this fork runs the **Release assets** workflow
(`.github/workflows/release-assets.yml`). It checks out the release tag, stamps the
commit hash and the tag's version (for `vX.Y.Z` tags) into the manifests, runs
`npm run build:unsigned`, and attaches `bluetube-lib.zip` and `bluetube-app.zip` to the
release. No Roku device or signing secrets are needed, so no `.squashfs.pkg` files are
produced; the app falls back to `bluetube-lib.zip` automatically.

To release: push your commits, then create a release with a new tag such as `v0.49.0`.
Don't mark it as a pre-release: `/releases/latest` (used by the app) skips pre-releases.
Assets appear a few minutes later, and BlueTube picks up the new library the next time it starts.
Sideload `bluetube-app.zip` only when the app shell itself changed. To rebuild the assets
of an existing release, run the workflow manually from the Actions tab with its tag.

`npm run build:unsigned` can also be run locally; the packages land in `release/`.

The workflow never signs a Store package. When `bluetube-app/` changes, sign the
release's `bluetube-app.zip` locally with `npm run sign:store` and upload the `.pkg`
by hand; see [PUBLISHING.md](./PUBLISHING.md#3-sign-the-package-locally).

### Scheduled maintenance

These workflows are maintenance jobs, not test runs. Both keep their schedules and
can also be run manually from the Actions tab.

- **Stats** runs daily. To publish Roku reports, enable the repository wiki and
  create its first page, then add the `EMAIL` and `EMAIL_APP_PASSWORD` Actions
  secrets for the mailbox that receives the reports. Without both secrets, the
  workflow records a notice and skips the wiki update.
- **Update Dependencies** runs weekly. It checks for npm updates even without
  credentials. To open the resulting PR, add a `GH_TOKEN` Actions secret with
  write access to repository contents and pull requests. Without it, the
  workflow records a notice and skips PR creation.
