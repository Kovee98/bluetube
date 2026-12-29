<script lang="ts">
  import { onMount } from "svelte";
  import { PlayletApi } from "lib/Api/PlayletApi";
  import { playletStateStore, translate } from "lib/Stores";
  import { ExternalControlProtocol } from "lib/Api/ExternalControlProtocol";
  import { get } from "svelte/store";

  let selectedRelease = "";
  let releases = [];

  let libUrl;
  let libUrlType;
  let appId = "693751";

  // Kept in step with PlayletLibUrls.MIN_VERSION in bluetube-app, which drops anything older at boot.
  const MIN_LIB_VERSION = "0.11.0";

  function isSupported(tag) {
    const version = /^v(\d+\.\d+\.\d+)$/.exec(tag ?? "")?.[1];
    return (
      !version ||
      version.localeCompare(MIN_LIB_VERSION, undefined, { numeric: true }) >= 0
    );
  }

  // Releases from before the rename only have playlet-lib.* assets, so they show as disabled.
  const LIB_ASSET_NAMES = ["bluetube-lib.zip", "bluetube-lib.squashfs.pkg"];

  // The Pre-release workflow republishes this rolling tag on every push to dev, so its fixed URL
  // always serves the most recent pre-release without the app shell resolving tags itself.
  const PRERELEASE_TAG = "pre-release";
  let prereleaseAvailable = true;

  onMount(async () => {
    const allReleases = await fetchReleaseTags();
    const prerelease = allReleases.find((r) => r.name === PRERELEASE_TAG);
    prereleaseAvailable = prerelease?.enabled ?? false;
    releases = allReleases.filter((r) => r.name !== PRERELEASE_TAG);
    setCurrentlyUsedRelease();
  });

  playletStateStore.subscribe((value) => {
    libUrl = PlayletApi.migratePlayletLibUrl(value?.app?.lib_url ?? "");
    libUrlType = value?.app?.lib_url_type;
    if (value?.app?.id) {
      appId = value?.app?.id;
    }
    setCurrentlyUsedRelease();
  });

  function setCurrentlyUsedRelease() {
    if (libUrlType !== "custom") {
      return;
    }

    const tags = [PRERELEASE_TAG, ...releases.map((r) => r.name)];
    for (let i = 0; i < tags.length; i++) {
      const release = tags[i];
      if (
        LIB_ASSET_NAMES.some(
          (asset) =>
            libUrl ===
            `https://github.com/Kovee98/bluetube/releases/download/${release}/${asset}`
        )
      ) {
        selectedRelease = release;
        break;
      }
    }
  }

  async function fetchReleaseTags() {
    const releases = [];
    let page = 1;
    const perPage = 100;
    while (true) {
      const response = await fetch(
        `https://api.github.com/repos/Kovee98/bluetube/releases?per_page=${perPage}&page=${page++}`
      );
      const responseReleases = await response.json();
      releases.push(...responseReleases);
      if (responseReleases.length < perPage) {
        break;
      }
    }
    return releases
      .filter((release) => isSupported(release.tag_name))
      .map((release) => {
        return {
          name: release.tag_name,
          enabled:
            release.assets.filter((asset) =>
              LIB_ASSET_NAMES.includes(asset.name)
            ).length > 0,
        };
      });
  }

  async function apply() {
    const trFn = get(translate);

    let version = selectedRelease;
    if (version === "") {
      version = "latest";
    } else if (version === PRERELEASE_TAG) {
      version = trFn("Pre-release");
    }

    if (
      !confirm(
        trFn(
          "Are you sure you want to change the BlueTube Library version to %1?"
        ).replace("%1", version) +
          `\n` +
          trFn("This will restart BlueTube.")
      )
    ) {
      return;
    }

    try {
      if (selectedRelease === "") {
        await PlayletApi.resetPlayletLibUrls();
      } else {
        await PlayletApi.showSetPlayletLibUrlsCode();
        const code = prompt(trFn("Enter the code you see on your Roku device"));
        if (!code) {
          return;
        }
        await PlayletApi.setPlayletLibUrls(
          PlayletApi.playletLibUrlsForTag(selectedRelease),
          code
        );
      }
    } catch (error) {
      console.error(error);
      alert(
        trFn(
          "Failed to change the BlueTube Library version. Please try again. See console for details."
        )
      );
      return;
    }

    alert(trFn("BlueTube Library version changed. BlueTube will now restart."));
    await ExternalControlProtocol.restartApp(appId);
  }
</script>

<div class="m-5">
  <div class="text-lg">{$translate("BlueTube Library version")}</div>
  <div class="text-xs text-gray-500">
    {$translate(
      "The version of BlueTube Lib to use. These correspond to tagged releases on Github. Releases that do not have a bluetube-lib.zip file are disabled."
    )}
  </div>

  <div class="join w-full m-1">
    <select
      bind:value={selectedRelease}
      class="select select-bordered join-item w-full mr-1"
    >
      <option selected value="">{$translate("Latest (default)")}</option>
      <option disabled={!prereleaseAvailable} value={PRERELEASE_TAG}
        >{$translate("Pre-release")}{prereleaseAvailable
          ? ""
          : ` (${$translate("not published")})`}</option
      >
      {#each releases as release}
        <option disabled={!release.enabled} value={release.name}
          >{release.name}</option
        >
      {/each}
    </select>
    <button class="join-item btn" on:click={apply}>{$translate("Apply")}</button
    >
  </div>
</div>
