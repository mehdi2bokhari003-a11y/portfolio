import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * A value that only exists in the browser (today's date, the URL, the device), `server` while
 * prerendering and hydrating: no hydration mismatch, no effect that sets state after mount.
 * `get` must return a primitive (compared with Object.is on every render).
 */
export function useClient<T extends string | number | boolean | null | undefined>(get: () => T, server: T): T {
  return useSyncExternalStore(subscribe, get, () => server);
}
