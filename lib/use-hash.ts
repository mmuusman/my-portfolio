import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  window.addEventListener("hashchange", notify);
  window.addEventListener("popstate", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("popstate", notify);
  };
};

/** The part of the address after "#", for views that can be linked to. Empty while prerendering. */
export const useHash = () => useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");

/** Changes it in place: no scrolling, and no extra step for the Back button. */
export function setHash(value: string) {
  window.history.replaceState(window.history.state, "", value ? `#${value}` : window.location.pathname + window.location.search);
  listeners.forEach((notify) => notify());
}
