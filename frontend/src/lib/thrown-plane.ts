import { useSyncExternalStore } from "react";
import type { PaperColor, PaperPattern } from "./planes.ts";

/** 방금 날린 비행기. API가 생기기 전까지 메모리에만 두므로 새로고침하면 사라진다. */
export type ThrownPlane = { placeId: string; color: PaperColor; pattern: PaperPattern };

let current: ThrownPlane | undefined;
const listeners = new Set<() => void>();

export function throwPlane(plane: ThrownPlane) {
  current = plane;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export function useThrownPlane(placeId: string): ThrownPlane | undefined {
  const plane = useSyncExternalStore(subscribe, () => current, () => undefined);
  return plane?.placeId === placeId ? plane : undefined;
}
