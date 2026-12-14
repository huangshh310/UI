import { useState, useEffect, useRef, useMemo } from "react";
import type { ContextWindowProps, ContextPart } from "./context-window.types.js";
import { windowTokens } from "./context-window.field.js";
interface Compression {
  id: string;
  before: number;
}

type WindowRow = ContextPart & { tokens: number };

function useCompressionNotice(rows: WindowRow[], pending?: string) {
  const [notice, setNotice] = useState<{ id: string; saved: number } | "failed">();
  const start = useRef<Compression | null>(null);
  useEffect(() => {
    const last = start.current;
    if (last && pending !== last.id) {
      const after = rows.find((row) => row.id === last.id)?.tokens ?? 0;
      if (last.before > after) setNotice({ id: last.id, saved: last.before - after });
      start.current = null;
    }
    if (pending && !start.current) {
      start.current = { id: pending, before: rows.find((row) => row.id === pending)?.tokens ?? 0 };
    }
  }, [pending, rows]);
  useEffect(() => {
    if (!notice) return;
    const clear = window.setTimeout(() => setNotice(undefined), 3000);
    return () => clearTimeout(clear);
  }, [notice]);

  function fail() {
    start.current = null;
    setNotice("failed");
  }
  return { notice, setNotice, fail };
}
function useWindowCompression(
  rows: WindowRow[],
  compacting: string | undefined,
  onCompact: ContextWindowProps["onCompact"],
  save: (id: string, tokens: number) => void,
) {
  const [busy, setBusy] = useState<string>();
  const pending = compacting ?? busy;

  const { notice, setNotice, fail } = useCompressionNotice(rows, pending);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function compact(row: (typeof rows)[number]) {
    setNotice(undefined);

    setBusy(row.id);
    if (onCompact) {
      try {
        await onCompact(row.id);
      } catch {
        fail();
      } finally {
        setBusy(undefined);
      }
      return;
    }
    const ratio = typeof row.compact === "number" ? Math.min(1, Math.max(0, row.compact)) : 0.28;
    timer.current = window.setTimeout(
      () => {
        save(row.id, Math.round(row.tokens * ratio));
        setBusy(undefined);
      },
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 1400,
    );
  }

  return { pending, notice, compact };
}

function prepareRows(
  parts: ContextPart[],
  removed: Map<string, Set<string>>,
  reduced: Map<string, number>,
) {
  return parts.map((part) => {
    const ignored = removed.get(part.id);
    const items = ignored ? part.items?.filter((item) => !ignored.has(item.id)) : part.items;
    const local = reduced.get(part.id);
    const tokens =
      local ?? items?.reduce((total, item) => total + item.tokens, 0) ?? part.tokens ?? 0;
    return {
      ...part,
      items,
      tokens: Math.max(0, tokens),
      compact: local === undefined ? part.compact : false,
    };
  });
}
export function useWindowRows({
  parts,
  expanded,
  onExpandedChange,
  compacting,
  onRemoveItem,
  onCompact,
}: ContextWindowProps) {
  const [opened, setOpened] = useState<string[]>([]);
  const open = expanded ?? opened;
  const [hover, setHover] = useState<string>();
  const [removed, setRemoved] = useState<Map<string, Set<string>>>(() => new Map());
  const [reduced, setReduced] = useState<Map<string, number>>(() => new Map());

  const rows = useMemo(() => prepareRows(parts, removed, reduced), [parts, removed, reduced]);
  const { pending, notice, compact } = useWindowCompression(
    rows,
    compacting,
    onCompact,
    (id, tokens) => setReduced((current) => new Map(current).set(id, tokens)),
  );
  function remove(id: string, item: string) {
    setHover(undefined);
    if (onRemoveItem) onRemoveItem(id, item);
    else setRemoved((current) => new Map(current).set(id, new Set(current.get(id)).add(item)));
  }
  function toggle(id: string) {
    const next = open.includes(id) ? open.filter((key) => key !== id) : [...open, id];
    if (!expanded) setOpened(next);
    onExpandedChange?.(next);
  }

  const selected = pending ? undefined : rows.find((row) => row.id === hover);
  return {
    rows,
    notice,
    pending,
    selected,
    open,
    toggle,
    remove,
    setHover,
    compact: (row: WindowRow) => {
      setHover(undefined);
      void compact(row);
    },
  };
}

export function windowUsage(rows: WindowRow[], limit: number, warnAt: number) {
  const used = rows.reduce((total, row) => total + row.tokens, 0);
  const capacity = Math.max(1, limit);
  const share = used / capacity;
  const percent = Math.round(share * 100);
  const left = windowTokens(Math.max(0, limit - used));
  const warn = share >= warnAt;
  const full = share >= 0.95;

  const tone = full ? "text-destructive" : warn ? "text-warning" : "text-muted-foreground";

  return { used, capacity, percent, left, warn, full, tone };
}
export type WindowState = ReturnType<typeof useWindowRows> & ReturnType<typeof windowUsage>;
