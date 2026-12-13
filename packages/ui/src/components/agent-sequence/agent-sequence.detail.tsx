import { cn } from "@matt-ui/utils";
import { ArrowRight, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { SequenceMark } from "./agent-sequence.diagram.js";
import { sequenceDuration, type SeqColumn, type SeqRow } from "./agent-sequence.model.js";
import { seqPanel, seqTag } from "./agent-sequence.variants.js";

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

export type SequenceSelection = {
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

export function SequenceDetail(props: SeqDetailProps) {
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
