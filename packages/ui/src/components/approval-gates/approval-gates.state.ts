import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type {
  ApprovalGate,
  ApprovalGatesBaseProps,
  ApprovalGatesData,
  ApprovalGatesLabels,
  GateDecision,
} from "./approval-gates.types.js";

function useGateEditing(
  openCount: number,
  labels: ApprovalGatesLabels,
  formatValue: (value: number) => string,
  onDecide?: ApprovalGatesBaseProps["onDecide"],
) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [announce, setAnnounce] = useState("");

  function decide(gate: ApprovalGate, decision: GateDecision, value?: string) {
    setEditing(null);
    setAnnounce(
      labels.announceDecided(
        labels.decisionName(decision),
        gate.action,
        formatValue(Math.max(0, openCount - 1)),
      ),
    );
    onDecide?.(gate.id, decision, value);
  }

  function startEdit(gate: ApprovalGate) {
    setEditing(gate.id);
    setDraft(
      gate.input ??
        gate.diff?.map((file) => file.lines.map((line) => line.text).join("\n")).join("\n") ??
        "",
    );
  }

  return { editing, draft, announce, setEditing, setDraft, decide, startEdit };
}

function useGateNavigation(
  open: readonly ApprovalGate[],
  root: RefObject<HTMLDivElement | null>,
  page: number | undefined,
  defaultPage: number,
  onPageChange: ((next: number) => void) | undefined,
) {
  const [innerPage, setInnerPage] = useState(defaultPage);
  const rawPage = page ?? innerPage;
  const maxIndex = Math.max(0, open.length - 1);
  const index = Math.min(Math.max(0, rawPage), maxIndex);
  const current = open[index];
  const currentId = current?.id;
  const latestRef = useRef({ index, onPageChange });
  useEffect(() => {
    latestRef.current = { index, onPageChange };
  }, [index, onPageChange]);

  const updatePage = (next: number) => {
    const clamped = Math.min(maxIndex, Math.max(0, next));
    if (page === undefined) setInnerPage(clamped);
    latestRef.current.onPageChange?.(clamped);
  };

  useEffect(() => {
    root.current
      ?.querySelector<HTMLButtonElement>("[data-gate-approve]")
      ?.focus({ preventScroll: true });
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 只在当前请求变化后聚焦新卡片的批准按钮；root 为稳定引用
  }, [currentId]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (open.length < 2) return;
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const clamped = Math.min(open.length - 1, Math.max(0, latestRef.current.index + delta));
      if (page === undefined) setInnerPage(clamped);
      latestRef.current.onPageChange?.(clamped);
    };
    element.addEventListener("keydown", onKeyDown);
    return () => element.removeEventListener("keydown", onKeyDown);
  }, [open.length, page, root]);

  const move = (delta: number) => updatePage(index + delta);
  return { index, current, move };
}

function useGateExpanded(
  expandedIds: readonly string[] | undefined,
  defaultExpandedIds: readonly string[],
  onExpandedIdsChange: ((ids: string[]) => void) | undefined,
) {
  const [inner, setInner] = useState<readonly string[]>(defaultExpandedIds);
  const current = expandedIds ?? inner;
  const expanded = useMemo(() => new Set(current), [current]);

  function toggle(id: string) {
    const next = expanded.has(id) ? current.filter((item) => item !== id) : [...current, id];
    if (expandedIds === undefined) setInner(next);
    onExpandedIdsChange?.(next);
  }

  return { expanded, toggle };
}

export function useGateStack(
  gates: ApprovalGatesData,
  input: ApprovalGatesBaseProps,
  labels: ApprovalGatesLabels,
  formatValue: (value: number) => string,
  root: RefObject<HTMLDivElement | null>,
) {
  const open = useMemo(() => gates.filter((gate) => gate.status === "open"), [gates]);
  const decided = useMemo(() => gates.filter((gate) => gate.status !== "open"), [gates]);
  const editingState = useGateEditing(open.length, labels, formatValue, input.onDecide);
  const navigation = useGateNavigation(
    open,
    root,
    input.page,
    input.defaultPage ?? 0,
    input.onPageChange,
  );
  const list = useGateExpanded(
    input.expandedIds,
    input.defaultExpandedIds ?? [],
    input.onExpandedIdsChange,
  );
  return {
    merged: gates,
    open,
    decided,
    canDecide: Boolean(input.onDecide),
    ...editingState,
    ...navigation,
    ...list,
  };
}
