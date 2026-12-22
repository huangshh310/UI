import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ArrowRight, X } from "lucide-react";
import { RelayPixelMark } from "./handoff-relay.glyph.js";
import type { RelayAgentSnapshot, RelayView } from "./handoff-relay.model.js";
import { relayStatusBadge } from "./handoff-relay.variants.js";

function RelayCardTopBar({ snap, view }: { snap: RelayAgentSnapshot; view: RelayView }) {
  const badge = relayStatusBadge[snap.status];
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium ring-1 ring-inset",
            badge.cls,
          )}
        >
          {view.labels.status[snap.status]}
        </span>
        <span className="text-[11.5px] text-muted-foreground tabular-nums">
          {view.labels.agentOrder(snap.index + 1, snap.total)}
        </span>
      </div>
      <BasePopover.Close
        aria-label={view.labels.closeCard}
        className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-3.5" />
      </BasePopover.Close>
    </div>
  );
}

function RelayCardIdentity({ snap }: { snap: RelayAgentSnapshot }) {
  const metaText = [snap.agent.role, snap.agent.model].filter(Boolean).join(" · ");
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/60 ring-1 ring-border">
          <RelayPixelMark agentId={snap.agent.id} tone={snap.tone} status={snap.status} />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[13.5px] font-semibold text-foreground">
            {snap.agent.name}
          </span>
          {metaText && (
            <span className="truncate text-[11.5px] text-muted-foreground">{metaText}</span>
          )}
        </div>
      </div>
      {snap.toolLogos.length > 0 && (
        <div className="flex shrink-0 items-center gap-1">
          {snap.toolLogos.map((tool, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="inline-flex size-6 items-center justify-center overflow-hidden rounded-md bg-card ring-1 ring-border"
            >
              {tool.logo}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function RelayCardHandoffs({ snap, view }: { snap: RelayAgentSnapshot; view: RelayView }) {
  if (!snap.handoffIn && !snap.handoffOut) return null;
  return (
    <div className="flex flex-col gap-1 border-t border-border/80 pt-2 text-[12px] leading-4.5">
      {snap.handoffIn && (
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span className="w-9 shrink-0 text-muted-foreground">{view.labels.from}</span>
          <span className="shrink-0 font-medium text-foreground">{snap.handoffIn.peerName}</span>
          <span className="truncate text-muted-foreground">{snap.handoffIn.text}</span>
        </div>
      )}
      {snap.handoffOut && (
        <div className="flex min-w-0 items-baseline gap-1.5">
          <span className="w-9 shrink-0 text-muted-foreground">{view.labels.to}</span>
          <span className="shrink-0 font-medium text-foreground">{snap.handoffOut.peerName}</span>
          <span className="truncate text-muted-foreground">{snap.handoffOut.text}</span>
        </div>
      )}
    </div>
  );
}

function RelayCardMetrics({ snap, view }: { snap: RelayAgentSnapshot; view: RelayView }) {
  const waiting = snap.status === "waiting";
  return (
    <div className="grid grid-cols-3 gap-2 border-t border-border/80 pt-2.5 tabular-nums">
      <div className="flex flex-col">
        <span className="text-[11px] text-muted-foreground">{view.labels.heldDuration}</span>
        <span className="text-[12.5px] font-semibold text-foreground">
          {waiting || snap.heldMs === null ? "–" : view.formatDuration(snap.heldMs)}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="text-[11px] text-muted-foreground">{view.labels.stepCount}</span>
        <span className="text-[12.5px] font-semibold text-foreground">
          {waiting ? "–" : snap.stepCount}
        </span>
      </div>
      <div className="flex flex-col">
        <span className="text-[11px] text-muted-foreground">{view.labels.cost}</span>
        <span className="text-[12.5px] font-semibold text-foreground">
          {waiting ? "–" : view.formatCost(snap.cost)}
        </span>
      </div>
    </div>
  );
}

export function RelayAgentCardPopup({
  snap,
  controlled,
  view,
  onJump,
}: {
  snap: RelayAgentSnapshot;
  controlled: boolean;
  view: RelayView;
  onJump: (ms: number) => void;
}) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side="bottom"
        sideOffset={8}
        collisionPadding={12}
        className="z-(--ui-z-popover)"
      >
        <BasePopover.Popup
          data-slot="relay-agent-card"
          className="box-border flex w-[276px] max-w-[calc(100vw-24px)] flex-col gap-2.5 rounded-2xl bg-popover p-3.5 font-sans text-[13px] leading-5 text-popover-foreground shadow-lg ring-1 ring-border outline-none [&_*]:box-border"
        >
          <RelayCardTopBar snap={snap} view={view} />
          <RelayCardIdentity snap={snap} />
          <RelayCardHandoffs snap={snap} view={view} />
          <RelayCardMetrics snap={snap} view={view} />
          {!controlled && (
            <BasePopover.Close
              onClick={() => onJump(snap.jumpToMs)}
              className="m-0 inline-flex h-8 w-full cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 font-sans text-[12px] font-medium text-card-foreground shadow-2xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
            >
              <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
              <span>{view.labels.jumpTo(view.formatDuration(snap.jumpToMs))}</span>
            </BasePopover.Close>
          )}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
