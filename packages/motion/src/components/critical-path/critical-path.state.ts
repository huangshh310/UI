import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  difference,
  navigate,
  resultFor,
  schedule,
  toAdjustments,
  type Adjustments,
  type ScheduledSpan,
  type Run,
  type Timeline,
} from "./critical-path.model.js";
import type { CriticalPathBaseProps, CriticalPathLabels } from "./critical-path.types.js";

/** 排程状态的外部输入：受控/非受控调整、回调与文案 */
export interface ScheduleOptions extends Pick<
  CriticalPathBaseProps,
  "edits" | "defaultEdits" | "onEditsChange"
> {
  format: (ms: number) => string;
  labels: CriticalPathLabels;
}
import { rowHeight } from "./critical-path.variants.js";

interface Gesture {
  id: number;
  x: number;
  y: number;
  item: ScheduledSpan;
  resize: boolean;
  msPerPixel: number;
  preview?: Adjustments;
}

const initialEdits: Adjustments = new Map();

interface EditContext {
  run: Run;
  timeline: Timeline;
  scale: number;
  step: number;
  active?: string;
  open?: string;
  buttons: React.RefObject<Map<string, HTMLButtonElement>>;
  chart: React.RefObject<HTMLFieldSetElement | null>;
  gesture: React.RefObject<Gesture | null>;
  dragged: React.RefObject<boolean>;
  setPreview: (value: Adjustments | undefined) => void;
  setOpen: (value: string | undefined) => void;
  setFocused: (id: string) => void;
  reset: () => void;
  commit: (edits: Adjustments) => void;
  adjust: (item: ScheduledSpan, duration: number, row: number) => Adjustments;
}
export interface TimelineState {
  timeline: Timeline;
  scale: number;
  selected?: ScheduledSpan;
  edited: boolean;
  dragging: boolean;
  announcement: string;
  reset: () => void;
  chart: EditContext["chart"];
  bindings: (
    item: ScheduledSpan,
  ) => Pick<
    React.ComponentProps<"button">,
    | "ref"
    | "tabIndex"
    | "onFocus"
    | "onBlur"
    | "onClick"
    | "onKeyDown"
    | "onPointerDown"
    | "onPointerMove"
    | "onPointerUp"
    | "onPointerCancel"
    | "onLostPointerCapture"
  >;
}
function useSchedule(run: Run, options: ScheduleOptions) {
  const { format, labels, onEditsChange } = options;
  const [inner, setInner] = useState(() => toAdjustments(run, options.defaultEdits));
  const controlled = useMemo(
    () => (options.edits ? toAdjustments(run, options.edits) : undefined),
    [run, options.edits],
  );
  const edits = controlled ?? inner;
  const [preview, setPreview] = useState<Adjustments>();
  const [announcement, announce] = useState("");
  const current = preview ?? edits;
  const timeline = useMemo(() => schedule(run, current), [run, current]);
  const scale = Math.max(1, run.baseEnd, timeline.end) * 1.18;

  function commit(next: Adjustments) {
    const landed = next === current ? timeline : schedule(run, next);
    if (!controlled) setInner(next);
    announce(
      labels.announce(
        difference(landed.end - run.baseEnd, format, labels),
        landed.critical.map((i) => i.span.name),
      ),
    );
    onEditsChange?.(resultFor(run, landed));
  }
  function adjust(item: ScheduledSpan, duration: number, row: number) {
    const next = new Map(edits);
    const { span } = item;
    if (duration === span.duration && run.lanes[row]!.id === span.lane) next.delete(span.id);
    else next.set(span.id, { duration, row });
    return next;
  }
  return {
    timeline,
    scale,
    announcement,
    commit,
    adjust,
    setPreview,
    edited: current.size > 0,
    dragging: !!preview,
  };
}
export function useCriticalTimeline(
  run: Run,
  step: number,
  options: ScheduleOptions,
): TimelineState {
  const scheduleState = useSchedule(run, options);
  const { timeline, commit } = scheduleState;
  const [open, setOpen] = useState<string>();
  const [focused, setFocused] = useState<string>();
  const gesture = useRef<Gesture | null>(null);
  const dragged = useRef(false);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const chart = useRef<HTMLFieldSetElement>(null);
  const active = focused ?? timeline.rows.find((row) => row.length)?.[0]?.span.id;
  function reset() {
    setOpen(undefined);
    if (active !== undefined) buttons.current.get(active)?.focus({ preventScroll: true });
    commit(initialEdits);
  }
  const ctx = {
    ...scheduleState,
    run,
    step,
    active,
    open,
    buttons,
    chart,
    gesture,
    dragged,
    setOpen,
    setFocused,
    reset,
  };
  return {
    ...scheduleState,
    chart,
    bindings: (item) => bindSpan(ctx, item),
    reset,
    selected: open === undefined ? undefined : timeline.byId.get(open),
  };
}

function editKey(ctx: EditContext, event: KeyboardEvent<HTMLButtonElement>, item: ScheduledSpan) {
  const { run, step, adjust, commit } = ctx;
  const { key, shiftKey, altKey } = event;
  if (shiftKey && ["ArrowLeft", "ArrowRight"].includes(key)) {
    const duration = Math.max(1, item.duration + (key === "ArrowLeft" ? -step : step));
    if (duration !== item.duration) commit(adjust(item, duration, item.row));
  } else if (altKey && ["ArrowUp", "ArrowDown"].includes(key)) {
    const row = item.row + (key === "ArrowUp" ? -1 : 1);
    if (run.lanes[row]) commit(adjust(item, item.duration, row));
  } else return false;
  return true;
}
function onKeyDown(ctx: EditContext, event: KeyboardEvent<HTMLButtonElement>, item: ScheduledSpan) {
  const { key } = event;
  const { gesture, timeline, setOpen, buttons } = ctx;
  if (event.ctrlKey || event.metaKey || gesture.current) return;
  if (key === "Escape") setOpen(undefined);
  else if (key.toLowerCase() === "r") ctx.reset();
  else if (!editKey(ctx, event, item)) {
    if (!["Home", "End", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) return;
    const next = navigate(timeline.rows, item, key);
    if (next) {
      setOpen(undefined);
      buttons.current.get(next.span.id)?.focus({ preventScroll: true });
    }
  }
  event.preventDefault();
  event.stopPropagation();
}
function begin(ctx: EditContext, event: PointerEvent<HTMLButtonElement>, item: ScheduledSpan) {
  const { chart, gesture, dragged, scale } = ctx;
  if (!event.isPrimary || event.button !== 0 || !chart.current) return;
  dragged.current = false;
  const resize = (event.target as Element).hasAttribute("data-resize");
  if (event.pointerType === "touch" && !resize) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  gesture.current = {
    id: event.pointerId,
    item,
    resize,
    x: event.clientX,
    y: event.clientY,
    msPerPixel: scale / chart.current.clientWidth,
  };
}
function move(ctx: EditContext, event: PointerEvent<HTMLButtonElement>) {
  const { gesture, dragged, run, timeline, setOpen, adjust, setPreview } = ctx;
  const g = gesture.current;
  if (!g || g.id !== event.pointerId) return;
  const dx = event.clientX - g.x;
  const dy = event.clientY - g.y;
  if (!dragged.current && Math.abs(g.resize ? dx : dy) < 3) return;
  dragged.current = true;
  const duration = g.resize
    ? Math.max(1, g.item.duration + Math.round((dx * g.msPerPixel) / 100) * 100)
    : g.item.duration;
  const row = g.resize
    ? g.item.row
    : Math.max(0, Math.min(run.lanes.length - 1, g.item.row + Math.round(dy / rowHeight)));
  const prior = timeline.byId.get(g.item.span.id)!;
  if (duration === prior.duration && row === prior.row) return;
  setOpen(undefined);
  g.preview = adjust(g.item, duration, row);
  setPreview(g.preview);
}
function finish(ctx: EditContext, event: PointerEvent<HTMLButtonElement>) {
  const { gesture, setPreview, commit } = ctx;
  const g = gesture.current;
  if (!g || g.id !== event.pointerId) return;
  gesture.current = null;
  setPreview(undefined);
  if (event.type === "pointerup" && g.preview) commit(g.preview);
}
function bindSpan(ctx: EditContext, item: ScheduledSpan) {
  const { active, buttons, dragged, open, setOpen, setFocused } = ctx;
  const end = (e: PointerEvent<HTMLButtonElement>) => finish(ctx, e);

  const { id } = item.span;
  return {
    ref: (el: HTMLButtonElement | null) => {
      if (el) buttons.current.set(id, el);
      else buttons.current.delete(id);
    },
    tabIndex: active === id ? 0 : -1,
    onFocus: () => setFocused(id),
    onBlur: () => setOpen(undefined),
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (e.detail && dragged.current) return;
      e.currentTarget.focus({ preventScroll: true });
      setOpen(open === id ? undefined : id);
    },
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => onKeyDown(ctx, e, item),
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => begin(ctx, e, item),
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => move(ctx, e),
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  };
}
