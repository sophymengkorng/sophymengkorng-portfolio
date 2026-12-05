"use client";

import { useSyncExternalStore } from "react";

/** Ticks once every 30 seconds — the clock shows minutes, so that is enough. */
function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 30_000);
  return () => clearInterval(id);
}

/**
 * The current time in `zone`, e.g. "16:42 local · UTC+7". The server can't know
 * the time a visitor sees, so it renders just the offset and the real clock
 * takes over after hydration.
 */
export function LocalTime({ zone, offset }: { zone: string; offset: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () =>
      new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(
        new Date(),
      ),
    () => null,
  );

  return (
    <span>
      {time ? `${time} local` : "Local time"} · {offset}
    </span>
  );
}
