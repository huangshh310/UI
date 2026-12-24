import { useEffect, useState, useSyncExternalStore } from "react";

const subscribeReduced = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReduced = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export const useOverviewReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReduced, readReduced, () => false);

export function useOverviewLiveTick(
  enabled: boolean,
  reducedMotion: boolean,
  intervalMs = 2200,
): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const id = window.setInterval(() => setTick((prev) => prev + 1), Math.max(800, intervalMs));
    return () => window.clearInterval(id);
  }, [enabled, intervalMs, reducedMotion]);
  return tick;
}
