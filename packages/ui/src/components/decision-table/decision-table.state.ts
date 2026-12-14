/**
 * DecisionTable 的检查状态 Hook、动效偏好与测量辅助。
 */
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import type { RuleEvaluation } from "./decision-table.dmn.js";
import { runCheck, type CheckSnapshot, type RowState } from "./decision-table.runner.js";
import type { DecisionHitPolicy, DecisionRequest } from "./decision-table.types.js";

export type { CheckSnapshot, RowState } from "./decision-table.runner.js";

const NOOP_SUBSCRIBE = () => () => {};
const canMatchMedia = (): boolean =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";
const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const readReducedMotion = (): boolean =>
  canMatchMedia() && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 订阅 prefers-reduced-motion；服务端与不支持 matchMedia 的环境视为 false。 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    canMatchMedia() ? subscribeReducedMotion : NOOP_SUBSCRIBE,
    readReducedMotion,
    () => false,
  );
}

function initialSnapshot(requestId: string | undefined, count: number): CheckSnapshot {
  return {
    requestId,
    phase: requestId === undefined ? "idle" : count === 0 ? "done" : "checking",
    rows: Array<RowState>(count).fill("wait"),
    revealed: Array<number>(count).fill(0),
    active: null,
  };
}

export function useDecisionCheck({
  request,
  evaluations,
  hitPolicy,
  pace,
  onDecide,
}: {
  request: DecisionRequest | undefined;
  evaluations: readonly RuleEvaluation[];
  hitPolicy: DecisionHitPolicy;
  pace: number;
  onDecide?: (ruleIds: string[]) => void;
}): CheckSnapshot {
  const requestId = request?.id;
  const count = evaluations.length;
  const reduced = useReducedMotion();
  const [snapshot, setSnapshot] = useState<CheckSnapshot>(() => initialSnapshot(requestId, count));
  const onDecideRef = useRef(onDecide);
  const notifiedRef = useRef<string | undefined>(undefined);
  const evaluationsRef = useRef(evaluations);
  useEffect(() => {
    onDecideRef.current = onDecide;
    evaluationsRef.current = evaluations;
  }, [evaluations, onDecide]);
  useEffect(() => {
    if (requestId === undefined) return;
    const notify = (id: string, ids: string[]) => {
      if (notifiedRef.current === id) return;
      notifiedRef.current = id;
      onDecideRef.current?.(ids);
    };
    return runCheck({
      requestId,
      evaluations: evaluationsRef.current.slice(0, count),
      hitPolicy,
      pace,
      reduced,
      apply: setSnapshot,
      notify,
    });
  }, [requestId, count, hitPolicy, pace, reduced]);
  if (snapshot.requestId === requestId && snapshot.rows.length === count) return snapshot;
  return initialSnapshot(requestId, count);
}

/** 仅当横向内容确实溢出时让滚动框可聚焦，兼顾键盘滚动与单焦点规则行。 */
export function useHorizontalOverflow(ref: RefObject<HTMLElement | null>): boolean {
  const [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const measure = () => setOverflow(frame.scrollWidth > frame.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    const table = frame.firstElementChild;
    if (table) observer.observe(table);
    return () => observer.disconnect();
  }, [ref]);
  return overflow;
}

export interface DetailPosition {
  top: number;
  left: number;
}

/** 把规则明细定位在对应行下方，并限制在组件宽度内。 */
export function useDetailPosition(
  rootRef: RefObject<HTMLElement | null>,
  openIndex: number | null,
): DetailPosition {
  const [position, setPosition] = useState<DetailPosition>({ top: 0, left: 12 });
  useLayoutEffect(() => {
    if (openIndex === null) return;
    const update = () => {
      const root = rootRef.current;
      const row = root?.querySelector<HTMLElement>(`[data-row="${openIndex}"]`);
      if (!root || !row) return;
      const rootRect = root.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      const maxLeft = Math.max(8, rootRect.width - 340 - 12);
      const left = Math.min(Math.max(12, rowRect.left - rootRect.left + 40), maxLeft);
      setPosition({ top: rowRect.bottom - rootRect.top + 6, left });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [openIndex, rootRef]);
  return position;
}
