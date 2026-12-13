import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { countAwayKinds, kindLabelText, sortAwayItems } from "./away-summary.model.js";
import type { AwayItem, AwayItemKind, AwaySummaryLabels } from "./away-summary.types.js";

export function useAwayClock(explicitNow?: Date | number): number {
  const [tick, setTick] = useState(() =>
    explicitNow instanceof Date ? explicitNow.getTime() : (explicitNow ?? Date.now()),
  );

  useEffect(() => {
    if (explicitNow !== undefined) return;
    const timer = window.setInterval(() => setTick(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [explicitNow]);

  if (explicitNow instanceof Date) return explicitNow.getTime();
  if (typeof explicitNow === "number") return explicitNow;
  return tick;
}

/** 保持已有条目在原槽位，避免用户点击解决某项时整列表跳动 */
export function useStableAwayOrder(items: readonly AwayItem[]): AwayItem[] {
  const [order, setOrder] = useState<string[]>(() => sortAwayItems(items).map((i) => i.id));
  const incomingIds = items.map((i) => i.id);
  const missing = items.filter((item) => !order.includes(item.id));
  const extraRemoved = order.some((id) => !incomingIds.includes(id));

  if (missing.length > 0 || extraRemoved) {
    const kept = order.filter((id) => incomingIds.includes(id));
    const added = sortAwayItems(missing).map((i) => i.id);
    setOrder([...kept, ...added]);
  }

  return useMemo(() => {
    const byId = new Map(items.map((item) => [item.id, item]));
    const result: AwayItem[] = [];
    for (const id of order) {
      const item = byId.get(id);
      if (item) result.push(item);
    }
    return result;
  }, [items, order]);
}

export function useAwayChanges(items: readonly AwayItem[], labels: AwaySummaryLabels) {
  const [prevKinds, setPrevKinds] = useState<Record<string, AwayItemKind>>(() =>
    Object.fromEntries(items.map((i) => [i.id, i.kind])),
  );
  const [announcement, setAnnouncement] = useState("");
  const [changedIds, setChangedIds] = useState<ReadonlySet<string>>(() => new Set());

  const changed = items.filter((item) => {
    const prev = prevKinds[item.id];
    return prev !== undefined && prev !== item.kind;
  });

  if (changed.length > 0) {
    const counts = countAwayKinds(items);
    const tail = counts.needsYou > 0 ? `，${labels.needsYou(counts.needsYou)}` : "";
    const parts = changed.map((i) => `${i.title}：${kindLabelText(i.kind, labels)}`);
    setAnnouncement(`${parts.join("；")}${tail}`);
    setChangedIds(new Set(changed.map((i) => i.id)));
    setPrevKinds(Object.fromEntries(items.map((i) => [i.id, i.kind])));
  } else if (items.length !== Object.keys(prevKinds).length) {
    setPrevKinds(Object.fromEntries(items.map((i) => [i.id, i.kind])));
  }

  return { announcement, changedIds };
}

export function useAwayPending(onAction?: (id: string, item: AwayItem) => void | Promise<unknown>) {
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(() => new Set());
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const runAction = useCallback(
    (item: AwayItem) => {
      if (!onAction || pendingIds.has(item.id)) return;
      const result = onAction(item.id, item);
      if (!result || typeof (result as Promise<unknown>).then !== "function") return;
      setPendingIds((prev) => new Set(prev).add(item.id));
      void Promise.resolve(result).finally(() => {
        if (!mountedRef.current) return;
        setPendingIds((prev) => {
          const next = new Set(prev);
          next.delete(item.id);
          return next;
        });
      });
    },
    [onAction, pendingIds],
  );

  return { pendingIds, runAction };
}

export function useAwayCollapse(
  controlled: boolean | undefined,
  defaultCollapsed: boolean,
  onCollapsedChange?: (collapsed: boolean) => void,
) {
  const [inner, setInner] = useState(defaultCollapsed);
  const collapsed = controlled ?? inner;

  const setCollapsed = useCallback(
    (next: boolean) => {
      if (controlled === undefined) setInner(next);
      onCollapsedChange?.(next);
    },
    [controlled, onCollapsedChange],
  );

  return { collapsed, setCollapsed };
}

export function useAwayEscape(
  collapsed: boolean,
  cardRef: RefObject<HTMLElement | null>,
  onEscape: () => void,
) {
  useEffect(() => {
    if (collapsed) return;
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (!cardRef.current?.contains(document.activeElement)) return;
      event.preventDefault();
      onEscape();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [collapsed, cardRef, onEscape]);
}

export function useAwayFocusManager(
  collapsed: boolean,
  ordered: readonly AwayItem[],
  dividerRef: RefObject<HTMLButtonElement | null>,
) {
  const actionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const lastFocusedId = useRef<string | null>(null);
  const prevCollapsed = useRef(collapsed);

  const registerAction = useCallback((id: string, node: HTMLButtonElement | null) => {
    if (node) actionRefs.current.set(id, node);
    else actionRefs.current.delete(id);
  }, []);

  const rememberFocus = useCallback((id: string) => {
    lastFocusedId.current = id;
  }, []);

  const focusAction = useCallback((id: string) => {
    actionRefs.current.get(id)?.focus();
  }, []);

  const focusFirstAvailable = useCallback(() => {
    const preferred = lastFocusedId.current;
    if (preferred && actionRefs.current.has(preferred)) {
      actionRefs.current.get(preferred)?.focus();
      return;
    }
    for (const item of ordered) {
      const btn = actionRefs.current.get(item.id);
      if (btn) {
        btn.focus();
        return;
      }
    }
  }, [ordered]);

  useEffect(() => {
    if (prevCollapsed.current === collapsed) return;
    prevCollapsed.current = collapsed;
    if (collapsed) dividerRef.current?.focus();
    else focusFirstAvailable();
  }, [collapsed, dividerRef, focusFirstAvailable]);

  return { registerAction, rememberFocus, focusAction };
}
