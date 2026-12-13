import { cn } from "@matt-ui/utils";
import { Wrench, X } from "lucide-react";
import type { SeqColumn, SeqModel, SeqRow } from "./agent-sequence.model.js";
import { seqLabel } from "./agent-sequence.variants.js";

export function SequenceMark({ column, working }: { column: SeqColumn; working: boolean }) {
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

export function SequenceBackdrop({ model, running }: { model: SeqModel; running: boolean }) {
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

export function SequenceLine({ row, last, times }: { row: SeqRow; last: boolean; times: boolean }) {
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
