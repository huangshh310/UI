import { useEffect, useState, type RefObject } from "react";
import type {
  ApprovalGate,
  ApprovalGatesProps,
  GateDecision,
  GateStatus,
} from "./approval-gates.types.js";

interface LocalDecision {
  status: GateStatus;
  note?: string;
}
const decisionName: Record<GateDecision, string> = {
  approved: "已批准",
  edited: "已修改并批准",
  rejected: "已拒绝",
};
function useGateDecisions(input: ApprovalGatesProps) {
  const { gates, onDecide } = input;
  const [decisions, setDecisions] = useState<Record<string, LocalDecision>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [announce, setAnnounce] = useState("");
  const merged: ApprovalGate[] = gates.map((gate) => ({ ...gate, ...decisions[gate.id] }));
  const open = merged.filter((gate) => gate.status === "open");
  const decided = merged.filter((gate) => gate.status !== "open");
  function decide(gate: ApprovalGate, decision: GateDecision, value?: string) {
    setDecisions((prev) => ({
      ...prev,
      [gate.id]: { status: decision, note: value ?? prev[gate.id]?.note },
    }));
    setEditing(null);
    setAnnounce(
      `${decisionName[decision]}：${gate.action}，剩余 ${Math.max(0, open.length - 1)} 个请求`,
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
  return {
    merged,
    open,
    decided,
    editing,
    draft,
    announce,
    setEditing,
    setDraft,
    decide,
    startEdit,
  };
}
function useGateNavigation(open: readonly ApprovalGate[], root: RefObject<HTMLDivElement | null>) {
  const [page, setPage] = useState(0);
  const index = Math.min(page, Math.max(0, open.length - 1));
  const current = open[index];
  const currentId = current?.id;
  useEffect(() => {
    root.current
      ?.querySelector<HTMLButtonElement>("[data-gate-approve]")
      ?.focus({ preventScroll: true });
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 只在当前请求变化后聚焦新卡片的批准按钮；root 为稳定引用
  }, [currentId]);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (open.length < 2) return;
      event.preventDefault();
      setPage((value) =>
        Math.min(open.length - 1, Math.max(0, value + (event.key === "ArrowRight" ? 1 : -1))),
      );
    };
    element.addEventListener("keydown", key);
    return () => element.removeEventListener("keydown", key);
  }, [open.length, root]);
  const move = (delta: number) => setPage(Math.min(open.length - 1, Math.max(0, index + delta)));
  return { index, current, move };
}
function useGateExpanded() {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  return { expanded, toggle };
}
export function useGateStack(input: ApprovalGatesProps, root: RefObject<HTMLDivElement | null>) {
  const decisions = useGateDecisions(input);
  const navigation = useGateNavigation(decisions.open, root);
  const list = useGateExpanded();
  return { ...decisions, ...navigation, ...list };
}
