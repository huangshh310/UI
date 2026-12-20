/**
 * ContextWindow 的状态管理、默认文案与用量计算。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  ContextPart,
  ContextWindowBaseProps,
  ContextWindowLabels,
} from "./context-window.types.js";

export const DEFAULT_CONTEXT_WINDOW_LABELS: ContextWindowLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无上下文占用数据",
  title: "上下文窗口",
  ofLimit: (limit) => `/ ${limit} tokens`,
  usageSummary: (used, limit, percent) => `已用 ${used} / ${limit} tokens，占比 ${percent}%`,
  compact: "压缩",
  compacted: "已压缩",
  compactAria: (actionLabel, partLabel) => `${actionLabel} ${partLabel}`,
  removeItemAria: (itemLabel) => `移除 ${itemLabel}`,
  compactingStatus: "正在压缩…",
  compactFailedStatus: "压缩失败，请重试",
  savedStatus: (saved) => `已释放 ${saved} tokens`,
  partShareStatus: (percent) => `占窗口 ${percent}%`,
  windowFullStatus: (left) => `窗口已满 · 剩余 ${left}`,
  leftStatus: (left) => `剩余 ${left}`,
  freeStatus: (left) => `可用 ${left}`,
  action: "新建会话",
};

interface Compression {
  id: string;
  before: number;
}

export type WindowRow = ContextPart & { tokens: number };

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
  onCompact: ContextWindowBaseProps["onCompact"],
) {
  const [busy, setBusy] = useState<string>();
  const pending = compacting ?? busy;
  const { notice, setNotice, fail } = useCompressionNotice(rows, pending);

  async function compact(row: WindowRow) {
    if (!onCompact) return;
    setNotice(undefined);
    setBusy(row.id);
    try {
      await onCompact(row.id);
    } catch {
      fail();
    } finally {
      setBusy(undefined);
    }
  }

  return { pending, notice, compact };
}

function prepareRows(parts: ContextPart[]): WindowRow[] {
  return parts.map((part) => {
    const tokens = part.items?.reduce((total, item) => total + item.tokens, 0) ?? part.tokens ?? 0;
    return { ...part, tokens: Math.max(0, tokens) };
  });
}

export interface WindowRowOptions {
  parts: ContextPart[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  compacting?: string;
  onRemoveItem?: (partId: string, itemId: string) => void;
  onCompact?: (partId: string) => void | Promise<void>;
}

export function useWindowRows({
  parts,
  expanded,
  defaultExpanded,
  onExpandedChange,
  compacting,
  onRemoveItem,
  onCompact,
}: WindowRowOptions) {
  const [opened, setOpened] = useState<string[]>(defaultExpanded ?? []);
  const open = expanded ?? opened;
  const [hover, setHover] = useState<string>();

  const rows = useMemo(() => prepareRows(parts), [parts]);
  const { pending, notice, compact } = useWindowCompression(rows, compacting, onCompact);

  function remove(id: string, item: string) {
    setHover(undefined);
    onRemoveItem?.(id, item);
  }

  function toggle(id: string) {
    const next = open.includes(id) ? open.filter((key) => key !== id) : [...open, id];
    if (expanded === undefined) setOpened(next);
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

export function windowUsage(
  rows: WindowRow[],
  limit: number,
  warnAt: number,
  format: (tokens: number) => string,
) {
  const used = rows.reduce((total, row) => total + row.tokens, 0);
  const capacity = Math.max(1, limit);
  const share = used / capacity;
  const percent = Math.round(share * 100);
  const left = format(Math.max(0, limit - used));
  const warn = share >= warnAt;
  const full = share >= 0.95;
  const tone = full ? "text-destructive" : warn ? "text-warning" : "text-muted-foreground";

  return { used, capacity, percent, left, warn, full, tone };
}

export type WindowState = ReturnType<typeof useWindowRows> & ReturnType<typeof windowUsage>;
