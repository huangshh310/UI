// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Wrench, X } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentSequenceVariants =
  "relative isolate box-border w-full min-w-0 font-sans text-xs leading-4 text-foreground [--seq-column:100px] [--seq-gutter:40px] [--seq-lightness:0.46] max-sm:[--seq-column:84px] max-sm:[--seq-gutter:32px] dark:[--seq-lightness:0.8] [&_*]:box-border";
export const seqChip =
  "relative mx-auto inline-flex h-7 max-w-[calc(100%-4px)] shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-solid border-border bg-card px-2 py-0 font-sans text-xs font-medium text-card-foreground shadow-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 aria-expanded:ring-1 aria-expanded:ring-ring pointer-coarse:before:absolute pointer-coarse:before:-inset-y-2 pointer-coarse:before:inset-x-0";
export const seqRow =
  "group relative m-0 block size-full cursor-pointer appearance-none rounded-md border-0 bg-transparent p-0 text-start font-sans text-xs leading-4 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-safe:transition-opacity motion-safe:duration-(--ui-duration-fast)";
export const seqLabel =
  "absolute block max-w-[min(224px,80%)] truncate rounded-md bg-[color-mix(in_oklab,currentColor_9%,var(--ui-card,var(--card)))] px-1.5 py-px font-normal group-hover:ring-1 group-hover:ring-current/25 group-aria-expanded:ring-1 group-aria-expanded:ring-current/40";
export const seqPanel =
  "fixed inset-auto z-(--ui-z-popover) m-0 box-border w-[248px] overflow-auto rounded-xl border border-solid border-border bg-popover p-2.5 text-left font-sans text-xs leading-4 wrap-anywhere text-popover-foreground shadow-lg";
export const seqTag =
  "inline-block rounded-md bg-muted px-1.5 py-px text-[11px] leading-4 text-muted-foreground";
export const seqMotion = `
@keyframes matt-seq-in {from {opacity:0;transform:translateY(3px)}}
@keyframes matt-seq-draw {from {clip-path:inset(0 100% 0 0)} to {clip-path:inset(0)}}
@keyframes matt-seq-tip {from {left:0;opacity:1} 82% {opacity:1} to {left:100%;opacity:0}}
@keyframes matt-seq-ripple {from {opacity:.65;transform:scale(.3)} to {opacity:0;transform:scale(1.7)}}
@keyframes matt-seq-flash {50% {opacity:.28}}
@keyframes matt-seq-sweep {from {transform:translateY(-100%)} to {transform:translateY(300%)}}
@keyframes matt-seq-note {from {stroke-dashoffset:1}}
@media (prefers-reduced-motion:no-preference){
  [data-slot=sequence-row] [data-slot=sequence-label], [data-slot=sequence-detail] {animation:matt-seq-in var(--ui-duration-normal) var(--ui-ease-out,ease-out) backwards}
  [data-slot=sequence-line] {animation:matt-seq-draw var(--ui-duration-slow) ease-out backwards}
  [data-slot=sequence-tip] {animation:matt-seq-tip var(--ui-duration-slow) ease-out both}
  [data-slot=sequence-ripple] {animation:matt-seq-ripple var(--ui-duration-slow) ease-out var(--ui-duration-slow) both}
  [data-slot=sequence-note] {stroke-dasharray:1;animation:matt-seq-note var(--ui-duration-slow) ease-out backwards}
  [data-slot=sequence-active] {animation:matt-seq-sweep calc(var(--ui-duration-slow)*5) linear infinite}
  [data-slot=sequence-working] rect {animation:matt-seq-flash calc(var(--ui-duration-slow)*3) ease-in-out infinite}
  [data-slot=sequence-working] rect:nth-child(2n) {animation-delay:calc(-1 * var(--ui-duration-slow))}
  [data-slot=sequence-working] rect:nth-child(3n) {animation-delay:calc(-2 * var(--ui-duration-slow))}
}`;
export interface SeqParticipant {
  id: string;
  name: string;
  kind?: "person" | "agent" | "tool";
  logo?: ReactNode;
  color?: string;
  model?: string;
  description?: string;
}

export interface SeqMessage {
  id: string;
  from: string;
  to: string;
  label: string;
  kind?: "call" | "reply";
  replyTo?: string;
  status?: "failed" | "waiting";
  at?: number;
  frame?: string;
  detail?: string;
}

export interface AgentSequenceProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  participants: readonly SeqParticipant[];
  messages: readonly SeqMessage[];
  running?: boolean;
  times?: boolean;
  onSelect?: (message: SeqMessage | null) => void;
  formatTime?: (ms: number) => string;
}
function SequencePerson({ column, working }: { column: SeqColumn; working: boolean }) {
  const { person, kind, sent, received, calls, busy } = column;
  const counts: [string, string | number][] = [
    ["发送", sent],
    ["接收", received],
  ];
  if (kind !== "person")
    counts.push([kind === "tool" ? "调用" : "任务", calls], ["忙碌", sequenceDuration(busy)]);
  return (
    <>
      <div className="flex items-center gap-1.5 pr-6 text-[13px] font-medium">
        <SequenceMark column={column} working={working} />
        {person.name}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        <span className={seqTag}>{{ agent: "智能体", tool: "工具", person: "用户" }[kind]}</span>
        {kind !== "person" && <span className={seqTag}>{working ? "工作中" : "空闲"}</span>}
        {person.model && <span className={seqTag}>{person.model}</span>}
      </div>
      {person.description && <p className="m-0 mt-2 text-muted-foreground">{person.description}</p>}
      <dl className="m-0 mt-3 flex gap-3 tabular-nums">
        {counts.map(([label, value]) => (
          <div key={label} className="min-w-0 flex-1">
            <dt className="text-[11px] text-muted-foreground">{label}</dt>
            <dd className="m-0 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function replyTiming(row: SeqRow, running: boolean) {
  const { from, to, at, message, pair } = row;
  if (from === to) return null;
  const reply = message.kind === "reply";
  if (!reply && !pair && running && !message.status) return "等待回复";
  if (at === undefined || pair?.at === undefined) return null;
  return `${reply ? "耗时" : "回复用时"} ${sequenceDuration(Math.abs(at - pair.at))}`;
}

function SequenceTags({ row }: { row: SeqRow }) {
  const { from, to, message, status } = row;
  const tone =
    message.status === "failed"
      ? "text-destructive"
      : message.status === "waiting"
        ? "text-warning"
        : undefined;
  return (
    <div className="mt-2 flex flex-wrap gap-1">
      <span className={cn(seqTag, tone)}>
        {from === to ? "备注" : message.kind === "reply" ? "回复" : "调用"}
      </span>
      {status && <span className={cn(seqTag, tone, "bg-current/10")}>{status}</span>}
      {message.frame && <span className={cn(seqTag, "uppercase")}>{message.frame}</span>}
    </div>
  );
}

function SequenceMessage({ row, running }: { row: SeqRow; running: boolean }) {
  const { from, to, message, time } = row;
  const timing = replyTiming(row, running);
  return (
    <>
      <div className="flex items-center gap-1.5 pr-5">
        <SequenceMark column={from} working={false} />
        <span className="truncate">{from.person.name}</span>
        {from !== to && (
          <>
            <ArrowRight className="shrink-0 text-muted-foreground" aria-hidden size={12} />
            <SequenceMark column={to} working={false} />
            <span className="truncate">{to.person.name}</span>
          </>
        )}
      </div>
      {message.label && (
        <p
          className={cn(
            "m-0 mt-2 text-[13px] font-medium",
            message.status === "failed" && "text-destructive",
            message.status === "waiting" && "text-warning",
          )}
        >
          {message.label}
        </p>
      )}
      <SequenceTags row={row} />
      {message.detail && (
        <pre className="m-0 mt-2 rounded-md bg-muted/70 p-2 font-mono text-[11px] whitespace-pre-wrap">
          {message.detail}
        </pre>
      )}
      {(time || timing) && (
        <div className="mt-2 flex flex-wrap gap-x-3 text-muted-foreground tabular-nums">
          {time && <span>发送于 {time}</span>}
          {timing && <span>{timing}</span>}
        </div>
      )}
    </>
  );
}

type SequenceSelection = {
  kind: "message" | "participant";
  id: string;
  trigger: HTMLButtonElement;
};
interface SeqDetailProps {
  id: string;
  selection: SequenceSelection;
  item: SeqColumn | SeqRow;
  running: boolean;
  close: (restore: boolean) => void;
}

function positionSequenceCard(
  card: HTMLElement,
  trigger: HTMLElement,
  box: HTMLElement,
  participant: boolean,
) {
  const bounds = box.getBoundingClientRect();
  const anchor = (
    trigger.querySelector("[data-slot=sequence-label]") ?? trigger
  ).getBoundingClientRect();
  if (anchor.right < bounds.left || anchor.left > bounds.right) return false;
  card.style.maxWidth = `${bounds.width - 8}px`;
  card.style.maxHeight = `${Math.max(120, Math.min(bounds.height - 8, window.innerHeight - 16))}px`;
  const { offsetWidth: w, offsetHeight: h } = card;
  const right = anchor.right + 10;
  const left = anchor.left - 10 - w;
  let x = (anchor.left + anchor.right - w) / 2;
  let y = anchor.bottom + 8;
  if (!participant && (right + w <= bounds.right || left >= bounds.left)) {
    x = right + w <= bounds.right ? right : left;
    y = anchor.top - 10;
  } else if (
    y + h > Math.min(bounds.bottom, window.innerHeight) &&
    anchor.top - h - 8 >= bounds.top
  ) {
    y = anchor.top - h - 8;
  }
  const minTop = Math.max(bounds.top + 4, 8);
  const maxTop = Math.min(bounds.bottom - 4, window.innerHeight - 8) - h;
  card.style.left = `${Math.max(bounds.left + 4, Math.min(x, bounds.right - w - 4))}px`;
  card.style.top = `${Math.max(minTop, Math.min(y, maxTop))}px`;
  return true;
}

function cardNavigation(
  card: HTMLDialogElement,
  trigger: HTMLButtonElement,
  close: SeqDetailProps["close"],
) {
  const exit = card.querySelector("button")!;
  return (event: globalThis.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (event.key !== "Tab" || event.target !== (event.shiftKey ? exit : trigger)) return;
    event.preventDefault();
    (event.shiftKey ? trigger : exit).focus({ preventScroll: true });
  };
}

function useSequenceCard({ selection, close }: SeqDetailProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const card = ref.current!;
    const { trigger, kind } = selection;
    const box = card.parentElement!;
    const keyDown = cardNavigation(card, trigger, close);
    const viewport = trigger.closest("[data-slot=sequence-scroll]")!;
    function position() {
      if (!positionSequenceCard(card, trigger, box, kind === "participant")) close(false);
    }
    function outside(event: Event) {
      const node = event.target;
      if (!(node instanceof Element) || card.contains(node)) return;
      if (viewport.contains(node) && node.closest("button")) return;
      close(false);
    }
    if (typeof card.showPopover === "function" && !card.matches(":popover-open")) {
      card.popover = "manual";
      card.showPopover();
      trigger.focus({ preventScroll: true });
    } else if (!card.popover) card.open = true;
    position();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(position);
    observer?.observe(card);
    observer?.observe(box);
    box.addEventListener("keydown", keyDown);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      observer?.disconnect();
      box.removeEventListener("keydown", keyDown);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [selection, close]);
  return ref;
}

function SequenceDetail(props: SeqDetailProps) {
  const { id, item, running, close } = props;
  const ref = useSequenceCard(props);
  return (
    <dialog
      id={id}
      ref={ref}
      data-slot="sequence-detail"
      aria-label={"message" in item ? item.message.label || item.name : item.person.name}
      className={cn(seqPanel, "block")}
    >
      <button
        type="button"
        aria-label="关闭"
        className="absolute top-1.5 right-1.5 grid size-6 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:before:absolute pointer-coarse:before:-inset-2"
        onClick={() => close(true)}
      >
        <X size={13} />
      </button>
      {"message" in item ? (
        <SequenceMessage row={item} running={running} />
      ) : (
        <SequencePerson column={item} working={running && item.active} />
      )}
    </dialog>
  );
}
function SequenceMark({ column, working }: { column: SeqColumn; working: boolean }) {
  const { person, kind, color } = column;
  if (person.logo)
    return (
      <span aria-hidden className="grid size-3.5 shrink-0 place-items-center [&_svg]:size-3.5">
        {person.logo}
      </span>
    );
  if (kind === "tool") return <Wrench aria-hidden size={14} />;
  const masks = [0b111101001, 0b111010101, 0b101101010, 0b010111101, 0b101010111, 0b111101111];
  let seed = 0;
  for (const c of person.id) seed = (Math.imul(seed, 31) + c.charCodeAt(0)) | 0;
  const mask = kind === "person" ? 511 : masks[Math.abs(seed) % masks.length]!;
  return (
    <svg
      aria-hidden
      data-slot={working ? "sequence-working" : "sequence-mark"}
      className="size-3.5 shrink-0"
      viewBox="0 0 14 14"
      fill="currentColor"
      style={{ color }}
    >
      {Array.from({ length: 9 }, (_, i) =>
        mask & (1 << i) ? (
          <rect
            key={i}
            x={1 + (i % 3) * 4.5}
            y={1 + Math.floor(i / 3) * 4.5}
            width="3"
            height="3"
            rx="0.5"
          />
        ) : null,
      )}
    </svg>
  );
}

function SequenceFrames({ frames }: Pick<SeqModel, "frames">) {
  return frames.map((frame) => (
    <div
      key={frame.top}
      data-slot="sequence-frame"
      className="absolute rounded-lg border border-solid border-border bg-card/85"
      style={{
        top: frame.top,
        height: frame.bottom - frame.top,
        left: `calc(${frame.left}% - 22px)`,
        width: `calc(${frame.right - frame.left}% + 44px)`,
      }}
    >
      <span className="absolute top-1 left-1.5 z-(--ui-z-popover) max-w-full truncate rounded-sm bg-card px-1 text-[10px] leading-3 font-medium tracking-wide text-muted-foreground uppercase">
        {frame.label}
      </span>
    </div>
  ));
}

function SequenceBackdrop({ model, running }: { model: SeqModel; running: boolean }) {
  const { columns, frames, calls, height } = model;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <SequenceFrames frames={frames} />
      {columns.map((c) => (
        <span
          key={c.person.id}
          className="absolute top-7 bottom-0 border-0 border-l border-dashed border-foreground/10"
          style={{ left: `${c.x}%` }}
        />
      ))}
      {calls.map(({ message, to, y, pair }) => (
        <span
          key={message.id}
          data-slot="sequence-bar"
          className="absolute w-1.5 -translate-x-1/2 overflow-hidden rounded-full border border-solid border-current/15 bg-[color-mix(in_oklab,currentColor_12%,var(--ui-card,var(--card)))]"
          style={{ top: y, left: `${to.x}%`, height: (pair?.y ?? height - 2) - y, color: to.color }}
        >
          {running && !pair && (
            <span
              data-slot="sequence-active"
              className="absolute top-0 left-0 h-1/2 w-full bg-linear-to-b from-transparent via-current/50 to-transparent motion-reduce:hidden"
            />
          )}
        </span>
      ))}
    </div>
  );
}

function SequenceArrow({ row }: { row: SeqRow }) {
  const { from, to, message } = row;
  return (
    <span
      className={cn("absolute top-6 h-px", from.index > to.index && "-scale-x-100")}
      style={{
        left: `calc(${Math.min(from.x, to.x)}% + 4px)`,
        width: `calc(${Math.abs(from.x - to.x)}% - 8px)`,
      }}
    >
      <span
        data-slot="sequence-line"
        className={cn(
          "absolute inset-0 border-0 border-t border-current/45 [mask-image:linear-gradient(to_right,transparent,currentColor)]",
          message.kind === "reply" ? "border-dashed" : "border-solid",
        )}
      />
      <span
        data-slot="sequence-tip"
        className="absolute -top-0.5 size-1.5 -translate-x-1/2 rounded-full bg-current opacity-0 shadow-[0_0_6px_currentColor]"
      />
      <span
        data-slot="sequence-ripple"
        className="absolute -top-1.5 -right-1.5 size-3 rounded-full border border-solid border-current opacity-0"
      />
      {message.status === "failed" && <X size={10} className="absolute -top-1 -right-1 bg-card" />}
    </span>
  );
}

function SequenceNote({ row, last }: { row: SeqRow; last: boolean }) {
  return (
    <span
      className={cn("absolute top-1 flex h-6 items-center gap-2", last && "flex-row-reverse")}
      style={{
        [last ? "right" : "left"]: `${last ? 100 - row.from.x : row.from.x}%`,
        maxWidth: `${last ? row.from.x : 100 - row.from.x}%`,
      }}
    >
      <svg
        width="22"
        height="28"
        className={cn("shrink-0 overflow-visible", last && "-scale-x-100")}
      >
        <path
          data-slot="sequence-note"
          d="M4 2H14Q20 2 20 8V20Q20 26 14 26H4"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.55"
          pathLength="1"
        />
      </svg>
      {row.message.label && (
        <span data-slot="sequence-label" className={cn(seqLabel, "relative min-w-0 max-w-full")}>
          {row.message.label}
        </span>
      )}
    </span>
  );
}

function SequenceLine({ row, last, times }: { row: SeqRow; last: boolean; times: boolean }) {
  const { message, from, to, time } = row;
  const color =
    message.status === "failed"
      ? "var(--ui-destructive,var(--destructive))"
      : message.status === "waiting"
        ? "var(--ui-warning,var(--warning))"
        : from.color;
  const ink =
    color === "currentColor"
      ? undefined
      : `oklch(from ${color} var(--seq-lightness) calc(c * .85) h)`;
  const center = (from.x + to.x) / 2;
  const span = Math.min(2 * center, 2 * (100 - center));
  return (
    <span aria-hidden className="absolute inset-0">
      {times && time && (
        <span className="absolute top-4 right-[calc(100%+9px)] text-[11px] whitespace-nowrap text-muted-foreground tabular-nums max-sm:right-[calc(100%+5px)] max-sm:text-[10px]">
          {time}
        </span>
      )}
      <span className="absolute inset-0" style={{ color: ink }}>
        {from === to ? (
          <SequenceNote row={row} last={last} />
        ) : (
          <>
            <SequenceArrow row={row} />
            {message.label && (
              <span
                data-slot="sequence-label"
                className={cn(seqLabel, "top-0 -translate-x-1/2")}
                style={{ left: `${center}%`, maxWidth: `min(224px, ${span}%)` }}
              >
                {message.label}
              </span>
            )}
          </>
        )}
      </span>
    </span>
  );
}
const part = (value: number) => String(value % 60).padStart(2, "0");

function sequenceClock(ms: number) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return `${minutes >= 60 ? `${Math.floor(minutes / 60)}:${part(minutes)}` : minutes}:${part(seconds)}`;
}

function sequenceDuration(ms: number) {
  if (ms < 1000) return `${ms} 毫秒`;
  const seconds = Math.floor(ms / 1000);
  return `${seconds >= 60 ? `${Math.floor(seconds / 60)} 分 ` : ""}${seconds % 60} 秒`;
}

function sequenceColumns(participants: readonly SeqParticipant[]) {
  let agent = 0;
  return participants.map((person, index) => {
    const kind = person.kind ?? "agent";
    const hue = [258, 306, 211, 158, 36, 350][agent % 6];
    const color =
      person.color ??
      (kind === "agent"
        ? `oklch(from var(--ui-primary, var(--primary)) l c ${hue})`
        : "currentColor");
    if (kind === "agent") agent++;
    return {
      person,
      index,
      kind,
      color,
      x: (100 * (index + 0.5)) / participants.length,
      sent: 0,
      received: 0,
      calls: 0,
      busy: 0,
      active: false,
    };
  });
}
type SeqColumn = ReturnType<typeof sequenceColumns>[number];
interface SeqRow {
  message: SeqMessage;
  from: SeqColumn;
  to: SeqColumn;
  top: number;
  y: number;
  at: number | undefined;
  time: string;
  name: string;
  status: string;
  pair?: SeqRow;
}
interface SeqFrame {
  label: string;
  top: number;
  bottom: number;
  left: number;
  right: number;
}

function makeSequenceRow(
  message: SeqMessage,
  from: SeqColumn,
  to: SeqColumn,
  top: number,
  format: (ms: number) => string,
): SeqRow {
  const at =
    message.at !== undefined && Number.isFinite(message.at) ? Math.max(0, message.at) : undefined;
  const time = at === undefined ? "" : format(at);
  const status =
    message.status === "failed" ? "失败" : message.status === "waiting" ? "等待确认" : "";
  const sender = from === to ? from.person.name : `${from.person.name} → ${to.person.name}`;
  const content = time ? `${time} ${message.label ?? ""}`.trim() : message.label;
  const name = [sender, content, status].filter(Boolean).join("，");
  return { message, from, to, top, y: top + 24, at, time, status, name };
}

function sequenceRows(
  columns: SeqColumn[],
  messages: readonly SeqMessage[],
  format: (ms: number) => string,
) {
  const lookup = new Map(columns.map((c) => [c.person.id, c]));
  const rows: SeqRow[] = [];
  const frames: SeqFrame[] = [];
  let top = 38;
  let group: SeqFrame | undefined;
  for (const message of messages) {
    const from = lookup.get(message.from),
      to = lookup.get(message.to);
    if (!from || !to) continue;
    if (group && group.label !== message.frame) {
      top += 8;
      group = undefined;
    }
    if (message.frame && !group) {
      group = { label: message.frame, top: top + 4, bottom: 0, left: 100, right: 0 };
      frames.push(group);
      top += 22;
    }
    rows.push(makeSequenceRow(message, from, to, top, format));
    top += from === to ? 44 : 36;
    if (group) {
      group.left = Math.min(group.left, from.x, to.x);
      group.right = Math.max(group.right, from.x, to.x);
      group.bottom = top + 3;
    }
  }
  return { rows, frames, height: top + 12 };
}

function matchSequenceReply(open: Map<string, SeqRow>, row: SeqRow) {
  const call = row.message.replyTo ? open.get(row.message.replyTo) : undefined;
  if (!call || call.from !== row.to || call.to !== row.from) return;
  row.pair = call;
  call.pair = row;
  open.delete(call.message.id);
}

function pairCalls(rows: SeqRow[]) {
  const open = new Map<string, SeqRow>();
  const calls: SeqRow[] = [];
  let failures = 0;
  let elapsed: number | undefined;
  for (const row of rows) {
    const { message, from, to, at } = row;
    if (at !== undefined) elapsed = Math.max(elapsed ?? 0, at);
    if (message.status === "failed") failures++;
    from.sent++;
    to.received++;
    if (from === to) continue;
    if (message.kind === "reply") {
      matchSequenceReply(open, row);
    } else if (message.status !== "failed") {
      to.calls++;
      calls.push(row);
      open.set(message.id, row);
    }
  }
  return { calls, failures, elapsed };
}

function measureBusyTime({ calls, elapsed }: ReturnType<typeof pairCalls>) {
  const busyUntil = new Map<SeqColumn, number>();
  for (const { to, at, pair } of calls) {
    if (!pair) to.active = true;
    const end = pair ? pair.at : elapsed;
    if (at === undefined || end === undefined) continue;
    const start = Math.max(at, busyUntil.get(to) ?? 0);
    to.busy += Math.max(0, end - start);
    busyUntil.set(to, Math.max(start, end));
  }
}

function sequenceModel(
  participants: readonly SeqParticipant[],
  messages: readonly SeqMessage[],
  format: (ms: number) => string,
) {
  const columns = sequenceColumns(participants);
  const diagram = sequenceRows(columns, messages, format);
  const stats = pairCalls(diagram.rows);
  measureBusyTime(stats);
  const working = columns.filter((c) => c.active).length;
  const longest = diagram.rows.reduce((length, row) => Math.max(length, row.time.length), 4);
  return { columns, ...diagram, ...stats, working, longest };
}
type SeqModel = ReturnType<typeof sequenceModel>;
function useSequenceEdges() {
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = viewport.current!;
    function measure() {
      node.parentElement!.toggleAttribute("data-left", node.scrollLeft > 1);
      node.parentElement!.toggleAttribute(
        "data-right",
        node.scrollWidth - node.clientWidth - node.scrollLeft > 1,
      );
    }
    measure();
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(node);
    observer?.observe(node.firstElementChild!);
    node.addEventListener("scroll", measure);
    return () => {
      observer?.disconnect();
      node.removeEventListener("scroll", measure);
    };
  }, []);
  return viewport;
}

function useSequenceSelection(model: SeqModel, onSelect: AgentSequenceProps["onSelect"]) {
  const [selection, setSelection] = useState<SequenceSelection>();
  const item =
    selection?.kind === "participant"
      ? model.columns.find((c) => c.person.id === selection.id)
      : model.rows.find((r) => r.message.id === selection?.id);
  const close = useCallback(
    (restore: boolean) => {
      if (!selection) return;
      setSelection(undefined);
      if (restore) selection.trigger.focus({ preventScroll: true });
      if (selection.kind === "message") onSelect?.(null);
    },
    [selection, onSelect],
  );
  if (selection && !item) setSelection(undefined);
  function toggle(trigger: HTMLButtonElement, id: string, row?: SeqRow) {
    if (selection?.trigger === trigger) return close(true);
    trigger.focus({ preventScroll: true });
    if (row) onSelect?.(row.message);
    else if (selection?.kind === "message") onSelect?.(null);
    setSelection({ trigger, id, kind: row ? "message" : "participant" });
  }
  return { selection, item, close, toggle };
}

function revealSequenceLabel(trigger: HTMLButtonElement) {
  const viewport = trigger.closest("[data-slot=sequence-scroll]")!;
  const bounds = viewport.getBoundingClientRect();
  const anchor = trigger.querySelector("[data-slot=sequence-label]") ?? trigger;
  const rect = anchor.getBoundingClientRect();
  if (rect.left < bounds.left || rect.right > bounds.right)
    viewport.scrollLeft += (rect.left + rect.right - bounds.left - bounds.right) / 2;
}

function useSequenceFocus(rows: SeqRow[]) {
  const [id, setId] = useState<string>();
  const active = rows.find((r) => r.message.id === id) ?? rows[0];
  function keyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    switch (event.key) {
      case "Home":
        next = 0;
        break;
      case "End":
        next = rows.length - 1;
        break;
      case "ArrowUp":
        next = Math.max(0, index - 1);
        break;
      case "ArrowDown":
        next = Math.min(rows.length - 1, index + 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    const list = event.currentTarget.closest("ol")!;
    list.children[next]?.querySelector("button")?.focus();
  }
  function focus(trigger: HTMLButtonElement, row: SeqRow) {
    setId(row.message.id);
    revealSequenceLabel(trigger);
  }
  return { active, keyDown, focus };
}
type SequenceView = {
  model: SeqModel;
  nav: ReturnType<typeof useSequenceSelection>;
  cardId: string;
  running: boolean;
  times: boolean;
};
function SequenceHeader({
  title,
  model,
  running,
  format,
}: {
  title: string;
  model: SeqModel;
  running: boolean;
  format: (ms: number) => string;
}) {
  const { working, failures, elapsed, rows } = model;
  return (
    <div className="mb-4 flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground tabular-nums">
      <h2 className="m-0 mr-auto max-w-full truncate text-[13px] leading-5 font-medium text-foreground">
        {title}
      </h2>
      {running && working > 0 ? (
        <span className="inline-flex items-center gap-1 text-info">
          <span className="size-1.5 rounded-full bg-current" />
          {working} 项进行中
        </span>
      ) : (
        failures > 0 && <span className="text-destructive">{failures} 项失败</span>
      )}
      <span>{rows.length} 条消息</span>
      {elapsed !== undefined && <span>{format(elapsed)}</span>}
    </div>
  );
}

function SequenceHeads({ model, nav, cardId, running }: SequenceView) {
  return (
    <div className="absolute inset-x-0 top-0 grid h-7 auto-cols-fr grid-flow-col">
      {model.columns.map((column) => {
        const { person } = column;
        const open = nav.item === column;
        return (
          <button
            key={person.id}
            type="button"
            className={seqChip}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? cardId : undefined}
            onClick={(e) => nav.toggle(e.currentTarget, person.id)}
          >
            <SequenceMark column={column} working={running && column.active} />
            <bdi className="truncate">{person.name}</bdi>
          </button>
        );
      })}
    </div>
  );
}

function SequenceMessages({ model, nav, cardId, times }: SequenceView) {
  const { rows, columns } = model;
  const focus = useSequenceFocus(rows);
  const selected = nav.item && "message" in nav.item ? nav.item : undefined;
  return (
    <ol aria-label="消息顺序" className="m-0 list-none p-0">
      {rows.map((row, index) => {
        const { message, from, to, name, top } = row;
        const open = selected === row;
        const dim = !!selected && !open && selected.pair !== row;
        return (
          <li
            key={message.id}
            className="absolute inset-x-0"
            style={{ top, height: from === to ? 44 : 36 }}
          >
            <button
              type="button"
              data-slot="sequence-row"
              aria-label={name}
              tabIndex={row === focus.active ? 0 : -1}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={open ? cardId : undefined}
              title={message.label}
              className={cn(seqRow, dim && "opacity-35 hover:opacity-90 focus-visible:opacity-100")}
              onFocus={(e) => focus.focus(e.currentTarget, row)}
              onKeyDown={(e) => focus.keyDown(e, index)}
              onClick={(e) => nav.toggle(e.currentTarget, message.id, row)}
            >
              <SequenceLine row={row} last={from.index === columns.length - 1} times={times} />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function SequenceCanvas(view: SequenceView) {
  const { model, running, times } = view;
  const { columns, rows, height, longest } = model;
  const viewport = useSequenceEdges();
  const gutter = times ? `calc(var(--seq-gutter) + ${(longest - 4) * 7}px)` : "0px";
  return (
    <div
      data-slot="sequence-scroll"
      ref={viewport}
      className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div
        className="relative"
        style={
          {
            marginLeft: gutter,
            minWidth: `calc(var(--seq-column) * ${columns.length})`,
            height: rows.length ? height : 88,
          } as CSSProperties
        }
      >
        <SequenceBackdrop model={model} running={running} />
        <SequenceHeads {...view} />
        <SequenceMessages {...view} />
        {!rows.length && (
          <span className="absolute inset-x-0 top-12 text-center text-muted-foreground">
            {running ? "等待消息" : "暂无消息"}
          </span>
        )}
      </div>
    </div>
  );
}

function SequenceDiagram(view: SequenceView) {
  const { nav, cardId, running } = view;
  return (
    <fieldset className="group/sequence relative m-0 min-w-0 border-0 p-0" dir="ltr">
      <legend className="sr-only">消息时序图</legend>
      <SequenceCanvas {...view} />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-6 bg-linear-to-r from-background to-transparent group-data-left/sequence:block"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-6 bg-linear-to-l from-background to-transparent group-data-right/sequence:block"
      />
      {nav.item && nav.selection && (
        <SequenceDetail
          id={cardId}
          selection={nav.selection}
          item={nav.item}
          close={nav.close}
          running={running}
        />
      )}
    </fieldset>
  );
}

export function AgentSequence({
  participants,
  messages,
  title,
  running = true,
  times,
  onSelect,
  formatTime = sequenceClock,
  className,
  ...props
}: AgentSequenceProps) {
  const cardId = useId();
  const model = useMemo(
    () => sequenceModel(participants, messages, formatTime),
    [participants, messages, formatTime],
  );
  const nav = useSequenceSelection(model, onSelect);
  const showTimes = times ?? (!model.rows.length || model.elapsed !== undefined);
  const latest = model.rows.at(-1);
  return (
    <div data-slot="agent-sequence" className={cn(agentSequenceVariants, className)} {...props}>
      <style>{seqMotion}</style>
      {title && (
        <SequenceHeader title={title} model={model} running={running} format={formatTime} />
      )}
      <SequenceDiagram
        model={model}
        nav={nav}
        cardId={cardId}
        running={running}
        times={showTimes}
      />
      <output aria-live="polite" className="sr-only">
        {latest && <span key={latest.message.id}>{latest.name}</span>}
      </output>
    </div>
  );
}
