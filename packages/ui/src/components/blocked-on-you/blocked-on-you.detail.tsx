import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { useRef } from "react";
import type { BlockedLane, BlockedItem } from "./blocked-on-you.model.js";
import type { BlockedOnYouBaseProps, BlockedOnYouLabels } from "./blocked-on-you.types.js";
import {
  blockedAction,
  blockedColor,
  blockedPanel,
  blockedPink,
} from "./blocked-on-you.variants.js";

export function BlockedMark({ lane, live }: { lane: BlockedLane; live: boolean }) {
  const { agent, index } = lane;
  let pattern = 0;
  for (let i = 0; i < agent.id.length; i++) pattern = (pattern * 31 + agent.id.charCodeAt(i)) & 511;
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="currentColor"
      className="size-4 shrink-0"
      data-slot={live ? "blocked-working" : "blocked-mark"}
      style={{ color: agent.color ?? blockedColor(index) }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={2 + (i % 3) * 5}
          y={2 + Math.floor(i / 3) * 5}
          width="3"
          height="3"
          rx=".5"
          opacity={(pattern | 69) & (1 << i) ? 1 : 0.2}
        />
      ))}
    </svg>
  );
}
export interface BlockedView {
  width: number;
  compact: boolean;
  track: number;
  formatTime: (t: number) => string;
  formatDuration: (ms: number) => string;
  labels: BlockedOnYouLabels;
  onResolve: BlockedOnYouBaseProps["onResolve"];
}
interface DetailProps {
  lane: BlockedLane;
  item: BlockedItem;
  view: BlockedView;
}
function BlockedFacts({ item, view }: { item: BlockedItem; view: BlockedView }) {
  const { formatTime, formatDuration, labels } = view;
  return (
    <dl
      data-slot="blocked-facts"
      className="m-0 grid grid-cols-3 gap-1 border-0 border-t border-solid border-border pt-2 text-xs leading-[18px] [&_dd]:m-0 [&_dd]:font-medium [&_dt]:text-muted-foreground"
    >
      <div>
        <dt>{labels.requestedAt}</dt>
        <dd>{formatTime(item.start)}</dd>
      </div>
      <div>
        <dt>{item.open ? labels.waitedSoFar : labels.waitDuration}</dt>
        <dd>{formatDuration(item.stop - item.start)}</dd>
      </div>
      {!item.open && (
        <div>
          <dt>{labels.answeredAt}</dt>
          <dd>{formatTime(item.stop)}</dd>
        </div>
      )}
    </dl>
  );
}
function BlockedBody({ lane, item, view }: DetailProps) {
  const { span, open } = item;
  return (
    <>
      <div className="flex items-center gap-2">
        <BlockedMark lane={lane} live={false} />
        <Popover.Title className="m-0 min-w-0 flex-1 text-[13px] leading-5 font-medium wrap-anywhere">
          {lane.agent.name}
          <span className="sr-only">：{span.title}</span>
        </Popover.Title>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1 rounded-md px-1.5 text-xs leading-5 font-medium",
            open ? "bg-(--blocked-pink)/10 text-(--blocked-pink)" : "bg-success/10 text-success",
          )}
        >
          {open ? (
            <span className="size-1.5 rounded-full bg-current" />
          ) : (
            <Check aria-hidden size={12} />
          )}
          {open ? view.labels.waiting : view.labels.answered}
        </span>
      </div>
      <Popover.Description className="m-0 wrap-anywhere">
        {span.ask ?? span.title}
      </Popover.Description>
      <BlockedFacts item={item} view={view} />
    </>
  );
}
function detailPosition(item: BlockedItem, { compact, width, track }: BlockedView) {
  const left = (compact ? 24 : 150) + item.left * track + 1;
  const cardWidth = compact ? width : 280;
  const shift = compact
    ? -left
    : left + cardWidth > width
      ? Math.max(-left, item.width * track - 2 - cardWidth)
      : 0;
  return { cardWidth, shift };
}
const detailClass = cn(
  blockedPanel,
  blockedPink,
  "grid gap-2 wrap-anywhere [--blocked-l:.59] dark:[--blocked-l:.76]",
);
export function BlockedDetail({ lane, item, view }: DetailProps) {
  const approve = useRef<HTMLButtonElement>(null);
  const { onResolve } = view;
  const { cardWidth, shift } = detailPosition(item, view);
  return (
    <Popover.Portal>
      <Popover.Positioner
        align="start"
        alignOffset={shift}
        sideOffset={8}
        collisionPadding={8}
        className="z-(--ui-z-popover)"
      >
        <Popover.Popup
          data-slot="blocked-detail"
          className={detailClass}
          style={{ width: cardWidth }}
          initialFocus={item.open && onResolve ? approve : true}
        >
          <BlockedBody lane={lane} item={item} view={view} />
          {item.open && onResolve && (
            <div className="flex flex-wrap justify-end gap-2">
              <Popover.Close
                className={cn(
                  blockedAction,
                  "bg-card text-card-foreground ring-1 ring-border hover:bg-muted",
                )}
              >
                {view.labels.later}
              </Popover.Close>
              <Popover.Close
                ref={approve}
                className={cn(
                  blockedAction,
                  "bg-foreground text-background hover:bg-foreground/90",
                )}
                onClick={() => onResolve(item.span)}
              >
                {view.labels.approve}
              </Popover.Close>
            </div>
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
