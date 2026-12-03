# Screenshots

## Roku

Captured from the dev app on a 1080p Roku TV.

| Home | Channel view |
| --- | --- |
| ![BlueTube home screen on Roku](./roku/home.jpg) | ![BlueTube channel view on Roku](./roku/channel.jpg) |

### Capturing more

Sideload the dev app, set `ROKU_DEV_TARGET` and `ROKU_DEVPASSWORD` in `.env`
(or pass `--host <ip>`), and run:

```sh
npm run screenshots:roku -- --store --channel <channelId>
```

The script launches the dev channel, uses ECP key presses to visit Home (including
the star-button video options), Subscriptions, Library, Bookmarks, Search,
Settings, Remote, and Info, and saves each screenshot to `roku/`. Key presses only
work when the Roku's **Settings > System > Advanced system settings > Control by
mobile apps** is set to **Enabled**. `--channel` opens a channel view through the
app's web server, which also works when that setting is **Limited**
(`--no-launch --only channel`). `--store` writes 1920x1080 PNG copies to
`roku/store/` for the Roku Store listing, upscaling captures from HD devices. Roku
screenshots don't include the video plane, so there is no player shot. Run with
`--help` for more options, such as `--only` and `--dry-run`. For a single manual
capture, use `npm run screenshot -- docs/screenshots/<name>`.

## BlueTube

The browser companion screenshots use demo data; the Roku splash is the
artwork included with the app.

| All subscriptions | Channel view |
| --- | --- |
| ![Combined subscription feed with new-upload dots and watch progress](./bluetube-subscriptions.png) | ![Subscription feed filtered to Trail Journal](./bluetube-subscription-channel.png) |

| Roku splash screen | Browser SponsorBlock settings |
| --- | --- |
| ![BlueTube Roku splash screen](../../bluetube-app/src/images/splash-screen_fhd.jpg) | ![SponsorBlock skip settings](./bluetube-sponsorblock.png) |

## Browser companion

These use demo data.

| Home                               | Search                                 | Settings                                   |
| ---------------------------------- | -------------------------------------- | ------------------------------------------ |
| ![Web app home](./webapp-home.png) | ![Web app search](./webapp-search.png) | ![Web app settings](./webapp-settings.png) |

| Bookmarks                            | Remote                         | Cast video                       |
| ------------------------------------ | ------------------------------ | -------------------------------- |
| ![Bookmarks](./webapp-bookmarks.png) | ![Remote](./webapp-remote.png) | ![Cast video](./webapp-cast.png) |

| App info                       |     |     |
| ------------------------------ | --- | --- |
| ![App info](./webapp-info.png) |     |     |
