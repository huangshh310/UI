import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import type { QueueAnchor } from "./agent-queue.detail.js";
import { buildQueueSnapshot, type QueueSnapshot } from "./agent-queue.model.js";
import type {
  AgentQueueBaseProps,
  AgentQueueData,
  AgentQueueLabels,
  QueueJob,
  QueueWorker,
} from "./agent-queue.types.js";

const EMPTY_JOBS: readonly QueueJob[] = [];
const EMPTY_WORKERS: readonly QueueWorker[] = [];

export function useQueueClock(controlledNow: number | undefined, hasWork: boolean): number {
  const [tick, setTick] = useState(() => controlledNow ?? Date.now());
  useEffect(() => {
    if (controlledNow !== undefined || !hasWork) return;
    const id = window.setInterval(() => setTick(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [controlledNow, hasWork]);
  return controlledNow ?? tick;
}

export function measureQueueAnchor(root: HTMLElement | null, btn: HTMLElement): QueueAnchor {
  if (!root) return { x: 8, y: 56, above: false };
  const rb = root.getBoundingClientRect();
  const bb = btn.getBoundingClientRect();
  const cardW = Math.min(276, Math.max(200, rb.width - 16));
  const x = Math.max(
    8,
    Math.min(rb.width - cardW - 8, bb.left - rb.left + bb.width / 2 - cardW / 2),
  );
  const above = rb.bottom - bb.bottom < 220 && bb.top - rb.top > 220;
  return { x, y: above ? bb.top - rb.top - 8 : bb.bottom - rb.top + 8, above };
}

export function useQueueAnnouncements(
  snap: QueueSnapshot,
  jobs: readonly QueueJob[],
  labels: AgentQueueLabels,
): string {
  const [message, setMessage] = useState("");
  const prevRef = useRef({ limited: false, over: false, failed: snap.failedCount, retries: 0 });
  useEffect(() => {
    const prev = prevRef.current;
    const limited = snap.activeRateLimit !== null;
    const retries = jobs.filter((j) => j.status === "queued" && (j.attempt ?? 1) > 1).length;
    if (limited && !prev.limited) setMessage(labels.announceRateLimited);
    else if (!limited && prev.limited) setMessage(labels.announceRateLimitEnded);
    else if (snap.overBackpressure && !prev.over)
      setMessage(labels.announceBackpressure(snap.queued.length));
    else if (snap.failedCount > prev.failed) setMessage(labels.announceFailed(snap.failedCount));
    else if (retries > prev.retries) setMessage(labels.announceRequeued);
    prevRef.current = { limited, over: snap.overBackpressure, failed: snap.failedCount, retries };
  }, [
    snap.activeRateLimit,
    snap.overBackpressure,
    snap.queued.length,
    snap.failedCount,
    jobs,
    labels,
  ]);
  return message;
}

function nextIndexForKey(key: string, idx: number, len: number): number {
  if (key === "ArrowDown" || key === "ArrowRight") return Math.min(len - 1, idx + 1);
  if (key === "ArrowUp" || key === "ArrowLeft") return Math.max(0, idx - 1);
  if (key === "Home") return 0;
  if (key === "End") return len - 1;
  return -1;
}

export function useQueueNavigation(
  props: Pick<AgentQueueBaseProps, "openId" | "defaultOpenId" | "onOpenChange">,
  navOrder: readonly QueueJob[],
  rootRef: React.RefObject<HTMLElement | null>,
) {
  const [innerOpen, setInnerOpen] = useState<string | null>(props.defaultOpenId ?? null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<QueueAnchor>({ x: 8, y: 72, above: false });
  const btnMap = useRef<Map<string, HTMLButtonElement>>(new Map());
  const triggerRef = useRef<HTMLElement | null>(null);

  const openId = props.openId !== undefined ? props.openId : innerOpen;
  const activeId =
    focusedId && navOrder.some((j) => j.id === focusedId) ? focusedId : (navOrder[0]?.id ?? null);

  const registerBtn = (id: string, el: HTMLButtonElement | null) => {
    if (el) btnMap.current.set(id, el);
    else btnMap.current.delete(id);
  };

  const setOpen = (next: string | null, job?: QueueJob) => {
    if (props.openId === undefined) setInnerOpen(next);
    props.onOpenChange?.(next, job);
  };

  const onSelect = (job: QueueJob, el: HTMLButtonElement) => {
    setFocusedId(job.id);
    triggerRef.current = el;
    setAnchor(measureQueueAnchor(rootRef.current, el));
    const next = openId === job.id ? null : job.id;
    setOpen(next, next ? job : undefined);
  };

  const onJobKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, jobId: string) => {
    const idx = navOrder.findIndex((j) => j.id === jobId);
    if (idx < 0) return;
    const nextIdx = nextIndexForKey(event.key, idx, navOrder.length);
    if (nextIdx < 0 || nextIdx === idx) return;
    event.preventDefault();
    const target = navOrder[nextIdx]!;
    setFocusedId(target.id);
    btnMap.current.get(target.id)?.focus();
  };

  return { openId, activeId, anchor, triggerRef, registerBtn, setOpen, onSelect, onJobKeyDown };
}

export function usePausedState(
  props: Pick<AgentQueueBaseProps, "paused" | "defaultPaused" | "onPausedChange">,
) {
  const [innerPaused, setInnerPaused] = useState(props.defaultPaused ?? false);
  const paused = props.paused ?? innerPaused;
  const toggle = props.onPausedChange
    ? () => {
        const next = !paused;
        if (props.paused === undefined) setInnerPaused(next);
        props.onPausedChange?.(next);
      }
    : undefined;
  return { paused, toggle };
}

export function useQueueComputed(
  data: AgentQueueData | undefined,
  props: AgentQueueBaseProps,
  paused: boolean,
) {
  const jobs = data?.jobs ?? EMPTY_JOBS;
  const workers = data?.workers ?? EMPTY_WORKERS;
  const windowMs = props.window ?? 120000;
  const hasWork = jobs.some((j) => j.status === "queued" || j.status === "running");
  const clock = useQueueClock(data?.now, hasWork && !paused);
  const snap = useMemo(
    () =>
      buildQueueSnapshot(
        jobs,
        workers,
        clock,
        windowMs,
        data?.rateLimits,
        data?.totals,
        props.backpressure,
      ),
    [jobs, workers, clock, windowMs, data?.rateLimits, data?.totals, props.backpressure],
  );
  return { workers, windowMs, clock, snap };
}
