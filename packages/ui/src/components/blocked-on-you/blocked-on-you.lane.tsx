import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import type { CSSProperties } from "react";
import { BlockedMark, BlockedDetail, type BlockedView } from "./blocked-on-you.detail.js";
import type { BlockedLane, BlockedItem } from "./blocked-on-you.model.js";
import { blockedColor, blockedHatch, blockedWork, blockedWait } from "./blocked-on-you.variants.js";

interface BarProps {
  item: BlockedItem;
  lane: BlockedLane;
  view: BlockedView;
  from: number;
}
function barStyle(item: BlockedItem) {
  return {
    left: `calc(${item.left * 100}% + 1px)`,
    width: `max(1px, calc(${item.width * 100}% - 2px))`,
  };
}
function WorkBar({ item, lane, view }: BarProps) {
  const { span, open } = item;
  const { labels } = view;
  const label = labels.workBar(
    lane.agent.name,
    span.title,
    open ? labels.working : labels.finished,
  );
  return (
    <span data-slot="blocked-work" style={barStyle(item)} className={blockedWork} title={label}>
      <span className="sr-only">{label}</span>
      {!view.compact && item.width * view.track >= 32 && (
        <span aria-hidden className="truncate px-2">
          {span.title}
        </span>
      )}
      {open && (
        <>
          <span
            data-slot="blocked-sweep"
            className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-card/70 to-transparent"
          />
          <span className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-linear-to-r from-transparent to-(--blocked-color)/20" />
        </>
      )}
    </span>
  );
}
function WaitBar({ item, lane, view, from }: BarProps) {
  const { span, open } = item;
  const { labels } = view;
  const time = view.formatDuration(item.stop - Math.max(from, item.start));
  const width = item.width * view.track - 2;
  const full = !view.compact && width >= 112;
  const showTime = width >= time.length * 6.5 + 12;
  return (
    <Popover.Root>
      <Popover.Trigger
        data-slot="blocked-wait"
        data-live={open ? "" : undefined}
        aria-label={labels.waitBar(
          lane.agent.name,
          open ? labels.waiting : labels.answered,
          span.title,
          time,
        )}
        style={barStyle(item)}
        className={cn(blockedWait, open && "bg-(--blocked-pink)/10")}
      >
        <span data-slot="blocked-stripes" aria-hidden className={blockedHatch} />
        {full && <span className="min-w-0 flex-1 truncate pl-2 text-left">{span.title}</span>}{" "}
        {showTime && (
          <span className={cn("shrink-0 whitespace-nowrap tabular-nums", full && "px-2")}>
            {time}
          </span>
        )}
        {open && (
          <span
            aria-hidden
            className="absolute inset-y-0 right-0 w-0.5 bg-current/70 shadow-[0_0_6px_currentColor]"
          />
        )}
      </Popover.Trigger>
      <BlockedDetail lane={lane} item={item} view={view} />
    </Popover.Root>
  );
}
export function BlockedRow({ lane, view, from }: Omit<BarProps, "item">) {
  const color = lane.agent.color ?? blockedColor(lane.index);
  return (
    <li
      className="grid h-11 grid-cols-[var(--blocked-columns)] items-center border-0 border-b border-solid border-border"
      style={{ "--blocked-color": color } as CSSProperties}
    >
      <div className="flex min-w-0 items-center gap-2 pr-2">
        <BlockedMark lane={lane} live={lane.working} />
        <span className="hidden truncate font-medium @min-[560px]:block" data-slot="blocked-name">
          {lane.agent.name}
        </span>
        <span className="sr-only @min-[560px]:hidden">{lane.agent.name}</span>
      </div>
      <div className="relative h-[26px] min-w-0">
        {lane.items.map((item) => {
          const Bar = item.span.kind === "wait" ? WaitBar : WorkBar;
          return <Bar key={item.span.id} item={item} lane={lane} view={view} from={from} />;
        })}
      </div>
      <span
        className={cn(
          "text-right text-xs whitespace-nowrap text-muted-foreground",
          lane.pending && "font-medium text-(--blocked-pink)",
        )}
      >
        {view.formatDuration(lane.waited)}
      </span>
    </li>
  );
}
