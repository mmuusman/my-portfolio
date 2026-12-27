import { useSyncExternalStore } from "react";

/** A tiny external store. Used for state shared by the 3D engine and React. */
export function createStore<T extends object>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  const get = () => state;
  const set = (patch: Partial<T>) => {
    const next = { ...state, ...patch };
    if ((Object.keys(patch) as (keyof T)[]).every((key) => Object.is(state[key], next[key]))) return;
    state = next;
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const getInitial = () => initial;
  const useStore = () => useSyncExternalStore(subscribe, get, getInitial);
  return { get, set, subscribe, useStore };
}
