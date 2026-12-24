import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ESSENTIALS_CATEGORY_ID } from "./app-directory.a-model.js";
import type {
  AppDirectoryData,
  AppDirectoryItem,
  AppDirectoryProps,
  AppDirectoryStatusFilter,
} from "./app-directory.types.js";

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

export const useDirectoryReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReduced, readReduced, () => false);

const toggleInSet = (prev: ReadonlySet<string>, id: string, add: boolean): ReadonlySet<string> => {
  const next = new Set(prev);
  if (add) next.add(id);
  else next.delete(id);
  return next;
};

const resolveInitialConnected = (
  defaultIds: readonly string[] | undefined,
  data: AppDirectoryData | undefined,
): ReadonlySet<string> =>
  defaultIds
    ? new Set(defaultIds)
    : new Set((data?.apps ?? []).filter((app) => Boolean(app.connected)).map((app) => app.id));

function useConnectionControl<TSource>(
  props: AppDirectoryProps<TSource>,
  data: AppDirectoryData | undefined,
) {
  const [innerSet, setInnerSet] = useState<ReadonlySet<string>>(() =>
    resolveInitialConnected(props.defaultConnectedIds, data),
  );
  const [busyIds, setBusyIds] = useState<ReadonlySet<string>>(() => new Set());
  const timersRef = useRef<Map<string, number>>(new Map());
  const connectedSet = useMemo(
    () => (props.connectedIds ? new Set(props.connectedIds) : innerSet),
    [innerSet, props.connectedIds],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers.values()) window.clearTimeout(id);
      timers.clear();
    };
  }, []);

  const commitToggle = useCallback(
    (app: AppDirectoryItem, nextConnected: boolean) => {
      if (!props.connectedIds) setInnerSet((prev) => toggleInSet(prev, app.id, nextConnected));
      props.onConnectChange?.(app.id, nextConnected, app);
    },
    [props],
  );

  const toggleConnect = useCallback(
    (app: AppDirectoryItem) => {
      if (busyIds.has(app.id)) return;
      const isConnected = connectedSet.has(app.id);
      const delay = props.connectDelayMs ?? 320;
      if (isConnected || delay <= 0) {
        commitToggle(app, !isConnected);
        return;
      }
      setBusyIds((prev) => toggleInSet(prev, app.id, true));
      const timerId = window.setTimeout(() => {
        timersRef.current.delete(app.id);
        setBusyIds((prev) => toggleInSet(prev, app.id, false));
        commitToggle(app, true);
      }, delay);
      timersRef.current.set(app.id, timerId);
    },
    [busyIds, commitToggle, connectedSet, props.connectDelayMs],
  );

  return { connectedSet, busyIds, toggleConnect };
}

function useFilterControl<TSource>(
  props: AppDirectoryProps<TSource>,
  data: AppDirectoryData | undefined,
) {
  const [innerCategory, setInnerCategory] = useState(
    () => props.defaultCategory ?? data?.categories[0]?.id ?? ESSENTIALS_CATEGORY_ID,
  );
  const [innerQuery, setInnerQuery] = useState(props.defaultSearchQuery ?? "");
  const [innerStatus, setInnerStatus] = useState<AppDirectoryStatusFilter>(
    props.defaultStatusFilter ?? "all",
  );
  const setCategory = useCallback(
    (next: string) => {
      if (props.activeCategory === undefined) setInnerCategory(next);
      props.onCategoryChange?.(next);
    },
    [props],
  );
  const setQuery = useCallback(
    (next: string) => {
      if (props.searchQuery === undefined) setInnerQuery(next);
      props.onSearchChange?.(next);
    },
    [props],
  );
  const setStatusFilter = useCallback(
    (next: AppDirectoryStatusFilter) => {
      if (props.statusFilter === undefined) setInnerStatus(next);
      props.onStatusFilterChange?.(next);
    },
    [props],
  );
  const clearFilters = useCallback(() => {
    setQuery("");
    setStatusFilter("all");
  }, [setQuery, setStatusFilter]);
  return {
    category: props.activeCategory ?? innerCategory,
    query: props.searchQuery ?? innerQuery,
    statusFilter: props.statusFilter ?? innerStatus,
    setCategory,
    setQuery,
    setStatusFilter,
    clearFilters,
  };
}

export function useAppDirectoryState<TSource>(
  props: AppDirectoryProps<TSource>,
  data: AppDirectoryData | undefined,
) {
  const filters = useFilterControl(props, data);
  const conn = useConnectionControl(props, data);
  return { ...filters, ...conn };
}
