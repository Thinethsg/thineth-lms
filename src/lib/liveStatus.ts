export interface LiveSessionStatus {
  state: "NOT_STARTED" | "UNLOCKED_SOON" | "LIVE" | "ENDED";
  label: string;
  unlocked: boolean;
  helperText: string;
}

export function getLiveSessionStatus(
  scheduledAt: string | Date,
  durationMinutes = 90
): LiveSessionStatus {
  const now = Date.now();
  const startMs = new Date(scheduledAt).getTime();
  const unlockMs = startMs - 15 * 60 * 1000;
  const endMs = startMs + durationMinutes * 60 * 1000;

  if (now < unlockMs) {
    const minsUntilUnlock = Math.ceil((unlockMs - now) / (1000 * 60));
    const hours = Math.floor(minsUntilUnlock / 60);
    const mins = minsUntilUnlock % 60;
    const waitLabel =
      hours > 0 ? `Unlocks in ${hours}h ${mins}m` : `Unlocks in ${mins}m`;
    return {
      state: "NOT_STARTED",
      label: "Class Not Started",
      unlocked: false,
      helperText: `${waitLabel} (15 mins before start)`,
    };
  }

  if (now >= unlockMs && now < startMs) {
    const minsLeft = Math.max(1, Math.ceil((startMs - now) / (1000 * 60)));
    return {
      state: "UNLOCKED_SOON",
      label: "Not Started • Join Unlocked",
      unlocked: true,
      helperText: `Starts in ${minsLeft}m (15-min early access open)`,
    };
  }

  if (now >= startMs && now <= endMs) {
    return {
      state: "LIVE",
      label: "Class Started • Live Now",
      unlocked: true,
      helperText: "Live session is currently in progress",
    };
  }

  return {
    state: "ENDED",
    label: "Class Ended",
    unlocked: false,
    helperText: "This live session has ended",
  };
}
