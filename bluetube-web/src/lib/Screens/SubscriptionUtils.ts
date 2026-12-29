// Mirrors SubscriptionChannelsUtils.bs in bluetube-lib.

export type ChannelForSort = {
  authorId: string;
  author: string;
  latestUploadTimestamp: number;
};

export type RecentUpload = {
  videoId: string;
  published: number;
};

export type SeenState = {
  since: number;
  seen: Record<string, number>;
};

// Channels you watched most recently come first (watchOrder: authorId -> rank, lower is
// more recent). Channels without watch history follow in alphabetical order.
export function sortChannels<T extends ChannelForSort>(channels: T[], watchOrder?: Record<string, number>): T[] {
  const rank = (channel: T) => {
    const value = watchOrder?.[channel.authorId];
    return typeof value === "number" ? value : undefined;
  };
  return [...channels].sort((a, b) => {
    const rankA = rank(a);
    const rankB = rank(b);
    let order = 0;
    if (rankA !== undefined || rankB !== undefined) {
      if (rankA === undefined) order = 1;
      else if (rankB === undefined) order = -1;
      else order = rankA - rankB;
    }
    return order || a.author.toLowerCase().localeCompare(b.author.toLowerCase()) ||
      (a.authorId < b.authorId ? -1 : a.authorId > b.authorId ? 1 : 0);
  });
}

export function mergeWatchOrder(cached: Record<string, number>, recent: Record<string, number>): Record<string, number> {
  const merged = { ...recent };
  let rank = Object.keys(recent).length;
  for (const [authorId] of Object.entries(cached).sort(([, a], [, b]) => a - b)) {
    if (!Object.hasOwn(merged, authorId)) merged[authorId] = rank++;
  }
  return merged;
}

// Collects resume progress (videoId -> percent) and watch order (authorId -> rank, 0 is the
// most recently watched channel) from watch history items, newest first.
export function summarizeWatchHistory(items: any[]) {
  const progress: Record<string, number> = {};
  const order: Record<string, number> = {};
  let rank = 0;
  for (const item of Array.isArray(items) ? items : []) {
    if (!item || typeof item.videoId !== "string" || !item.videoId) continue;
    const percent = item.percentDurationWatched;
    if (typeof percent === "number" && percent > 0 && !(item.videoId in progress)) {
      progress[item.videoId] = percent;
    }
    if (typeof item.authorId === "string" && item.authorId && !(item.authorId in order)) {
      order[item.authorId] = rank++;
    }
  }
  return { progress, order };
}

// Recent uploads newer than unseenSince that haven't been hovered yet.
export function pendingUnseenVideoIds(
  recentUploads: RecentUpload[] | undefined,
  unseenSince: number | undefined,
  hovered: Set<string>
): string[] {
  if (!Array.isArray(recentUploads)) return [];
  const since = typeof unseenSince === "number" ? unseenSince : 0;
  return recentUploads
    .filter((upload) =>
      typeof upload?.videoId === "string" &&
      typeof upload.published === "number" &&
      upload.published > since &&
      !hovered.has(upload.videoId)
    )
    .map((upload) => upload.videoId);
}

// Marks channels with uploads newer than what the user has seen. Returns a compacted
// state: "since" is a watermark below which nothing is new, and "seen" only keeps
// channels that would otherwise look new.
export function updateUnseen(
  channels: (ChannelForSort & { unseen?: boolean; unseenSince?: number })[],
  state: SeenState | undefined,
  now: number
): SeenState {
  if (!state || typeof state.since !== "number" || !state.seen || typeof state.seen !== "object") {
    // First run: start from now so existing uploads are not all marked as new.
    state = { since: now, seen: {} };
  }
  const since = state.since;
  let oldestUnseen: number | undefined;
  let newestUpload = since;
  for (const channel of channels) {
    const latest = channel.latestUploadTimestamp;
    const seen = typeof state.seen[channel.authorId] === "number" ? state.seen[channel.authorId] : 0;
    channel.unseen = typeof latest === "number" && latest > since && latest > seen;
    // Uploads after this point are the ones the user hasn't seen yet.
    channel.unseenSince = Math.max(since, seen);
    if (channel.unseen && (oldestUnseen === undefined || latest < oldestUnseen)) {
      oldestUnseen = latest;
    }
    if (typeof latest === "number" && latest > newestUpload) {
      newestUpload = latest;
    }
  }
  const newSince = Math.max(since, oldestUnseen !== undefined ? oldestUnseen - 1 : newestUpload);
  const newSeen: Record<string, number> = {};
  for (const [authorId, seen] of Object.entries(state.seen)) {
    if (typeof seen === "number" && seen > newSince) newSeen[authorId] = seen;
  }
  return { since: newSince, seen: newSeen };
}

export function markSeen(state: SeenState | undefined, authorId: string, latestUploadTimestamp: number): boolean {
  if (!state?.seen || typeof latestUploadTimestamp !== "number") return false;
  const seen = state.seen[authorId];
  if (latestUploadTimestamp <= state.since || (typeof seen === "number" && latestUploadTimestamp <= seen)) {
    return false;
  }
  state.seen[authorId] = latestUploadTimestamp;
  return true;
}

function seenStorageKey(profileId: string) {
  return `playlet.subscriptions.seen.${profileId}`;
}

export function loadSeenState(profileId: string): SeenState | undefined {
  try {
    const value = JSON.parse(localStorage.getItem(seenStorageKey(profileId)) || "null");
    return value || undefined;
  } catch {
    return undefined;
  }
}

export function saveSeenState(profileId: string, state: SeenState) {
  try {
    localStorage.setItem(seenStorageKey(profileId), JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode, quota); the dots just won't persist.
  }
}

// The last known watch order, so the channel list is ordered before watch history loads.
function watchOrderStorageKey(profileId: string) {
  return `playlet.subscriptions.watchOrder.${profileId}`;
}

export function loadWatchOrder(profileId: string): Record<string, number> {
  try {
    const value = JSON.parse(localStorage.getItem(watchOrderStorageKey(profileId)) || "null");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

export function saveWatchOrder(profileId: string, order: Record<string, number>) {
  try {
    localStorage.setItem(watchOrderStorageKey(profileId), JSON.stringify(order));
  } catch {
    // Without storage the list is just reordered once watch history loads.
  }
}
