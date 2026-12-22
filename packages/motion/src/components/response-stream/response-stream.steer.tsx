import { cn } from "@matt-ui/utils";
import { Clock, CornerDownRight, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type {
  ResponseSteer,
  ResponseSteerKind,
  ResponseStreamLabels,
} from "./response-stream.types.js";
import {
  streamActionBtn,
  streamChip,
  streamChipRemove,
  streamIconBtn,
  streamIndent,
  streamTagBase,
  streamTagQueued,
  streamTagSteer,
  streamTagSteerWrap,
} from "./response-stream.variants.js";

function SteerChip({
  item,
  badge,
  labels,
  onRemove,
}: {
  item: ResponseSteer;
  badge: string;
  labels: ResponseStreamLabels;
  onRemove?: (id: string) => void;
}) {
  const isSteer = item.kind === "steer";
  const Icon = isSteer ? CornerDownRight : Clock;
  return (
    <li className={streamChip}>
      <Icon size={13} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      {isSteer ? (
        <span className={streamTagSteerWrap}>
          <span className={cn(streamTagBase, streamTagSteer)}>{badge}</span>
        </span>
      ) : (
        <span className={cn(streamTagBase, streamTagQueued)}>{badge}</span>
      )}
      <bdi className="min-w-0 flex-1 truncate text-card-foreground" title={item.text}>
        {item.text}
      </bdi>
      {onRemove && (
        <button
          type="button"
          aria-label={labels.removeSteer(item.text)}
          onClick={() => onRemove(item.id)}
          className={streamChipRemove}
        >
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

export function SteerStrip({
  items,
  labels,
  onRemove,
}: {
  items: readonly ResponseSteer[];
  labels: ResponseStreamLabels;
  onRemove?: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  if (!items.length) return null;
  const firstQueuedId = items.find((item) => item.kind === "queued")?.id;
  const overflow = Math.max(0, items.length - 3);
  const visible = expanded || overflow === 0 ? items : items.slice(0, 3);

  return (
    <ul
      data-slot="response-stream-steers"
      aria-label={labels.steerListAriaLabel}
      className={cn("m-0 mb-2.5 flex list-none flex-col gap-1.5 p-0", streamIndent)}
    >
      {visible.map((item) => (
        <SteerChip
          key={item.id}
          item={item}
          badge={
            item.kind === "steer"
              ? labels.steerBadge
              : item.id === firstQueuedId
                ? labels.nextQueuedBadge
                : labels.queuedBadge
          }
          labels={labels}
          onRemove={onRemove}
        />
      ))}
      {overflow > 0 && (
        <li>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="m-0 inline-flex cursor-pointer appearance-none items-center rounded-sm border-0 bg-transparent px-1 py-0.5 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
          >
            {expanded ? labels.collapseSteers : labels.moreSteers(overflow)}
          </button>
        </li>
      )}
    </ul>
  );
}

interface QuickSteerBarProps {
  labels: ResponseStreamLabels;
  onSubmit: (text: string, kind: ResponseSteerKind) => void;
  onClose: () => void;
}

export function QuickSteerBar({ labels, onSubmit, onClose }: QuickSteerBarProps) {
  const [draft, setDraft] = useState("");
  const send = (kind: ResponseSteerKind) => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSubmit(trimmed, kind);
    setDraft("");
    onClose();
  };
  const disabled = !draft.trim();
  return (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        send("steer");
      }}
      className="mt-2 flex flex-wrap items-center gap-1.5"
    >
      <input
        type="text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={labels.steerInputPlaceholder}
        aria-label={labels.steerInputAriaLabel}
        className="h-7 min-w-40 flex-1 rounded-md border-0 bg-card px-2.5 font-sans text-xs leading-4 text-card-foreground shadow-xs ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/stream:rounded-full dark:bg-muted/60"
      />
      <button type="submit" disabled={disabled} className={streamActionBtn}>
        {labels.sendSteer}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => send("queued")}
        className={streamActionBtn}
      >
        {labels.addToQueue}
      </button>
      <button
        type="button"
        aria-label={labels.closeSteerInput}
        onClick={onClose}
        className={streamIconBtn}
      >
        <X size={13} aria-hidden="true" />
      </button>
    </form>
  );
}
