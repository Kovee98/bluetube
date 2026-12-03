# PRIVACY POLICY

_Last updated: December 3, 2026_

This policy covers **BlueTube**, the Roku app, and its browser companion web app.
BlueTube is an independent, open-source project based on
[Playlet](https://github.com/iBicha/playlet). It is not affiliated with YouTube or Google.

## Summary

- BlueTube does not collect, sell, or share personal information.
- BlueTube does not show advertising, personalized or otherwise.
- BlueTube does not send analytics, telemetry, or crash reports.
- BlueTube talks to the third-party services described below only to find and
  play the content you ask for. Those services receive your IP address with each
  request, like any website you visit.

## Data stored on your Roku

BlueTube stores its settings, profiles, and the sign-in tokens for accounts you
add (YouTube or Invidious) on your Roku device. This data stays on the device.
You can remove it by logging out of a profile or uninstalling the app.

BlueTube's Library shows the signed-in account's watch history, playlists, and
(for YouTube profiles) liked videos; it does not keep its own copy on the Roku.
Pressing Like in the player likes or unlikes the video on the signed-in YouTube
account. Saving, removing, or reordering playlist videos changes the playlist on
the signed-in YouTube account. Opening comments sends the video ID to the
configured video backend.

## Browser companion and local network

While BlueTube is open, it runs a small web server on your Roku (port 8888) so
you can use the browser companion, cast from your phone, and connect using the
YouTube app ("Connect with Wi-Fi"/DIAL). This server is only reachable from your
local network and does not send data to the developer.

When you send feedback from the companion's Info page, it opens a pre-filled
GitHub issue in your browser with app, device, and settings details. Nothing is
sent unless you submit that issue yourself, and you can edit it before you do.

## Innertube (YouTube)

When the built-in backend is in use, BlueTube requests content directly from
YouTube's Innertube APIs. Only what is needed to browse and play the requested
content is sent.

When a YouTube account is used in BlueTube, Innertube traffic is associated with
that account. This is necessary for account features such as subscriptions,
playlists, likes, and watch history. YouTube's handling of that data is governed
by [Google's Privacy Policy](https://policies.google.com/privacy).

## Playback support server

To play some videos, BlueTube asks a support server operated by the Playlet
project to decode YouTube's stream signatures. These requests contain the
video's stream URLs (which include the video ID) and may include an anonymous
playback token generated on the device. They do not contain your account
credentials, and BlueTube does not use them to identify you.

## Invidious

BlueTube may request information from one or more [Invidious](https://invidious.io/)
servers, depending on your configuration. Only the information needed to show
the requested content is sent.

Some Invidious servers are public instances hosted by volunteers (listed at
[api.invidious.io](https://api.invidious.io/)). Although Invidious is designed
to be privacy friendly, the operator of an instance could see your IP address,
the videos you watch, and your search terms. If that concerns you, you can host
your own Invidious instance and use it from BlueTube.

## SponsorBlock

BlueTube may request information from a
[SponsorBlock](https://github.com/ajayyy/SponsorBlock) server to find sponsored
and other skippable segments of the videos you watch. BlueTube uses
SponsorBlock's hashed lookups, so the exact video ID is not sent.

BlueTube may also send an anonymous "skipped" event to SponsorBlock when a
segment is skipped. It carries no tracking information; it only lets
contributors know their submissions are being used. You can turn SponsorBlock
off in Settings.

## Cast from phone (LeanBack / Lounge API)

Casting from the YouTube app or with a "Link with TV" code is a convenience
feature. While it is in use, the videos being watched, the queue, and the
player state are routed through YouTube's servers.

BlueTube limits what is shared: it randomizes the device ID, starts a fresh
session on each launch, and only sends the fields the feature needs. BlueTube
does not join a session until a device tries to connect over DIAL ("Connect with
Wi-Fi") or you open the `Link with TV code` page.

If you do not want to use this feature, do not connect from the YouTube app or
the browser companion, and do not open the `Link with TV code` page.

## Children

BlueTube is not directed at children under 13 and does not knowingly collect
information from them.

## Changes and contact

Changes to this policy are published in this file in the
[BlueTube repository](https://github.com/Kovee98/bluetube/blob/main/PRIVACY.md).
Questions or requests can be sent by
[opening an issue](https://github.com/Kovee98/bluetube/issues/new).
