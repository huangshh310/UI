import { cn } from "@matt-ui/utils";
import { Inbox } from "lucide-react";
import {
  buildHubSnapshot,
  buildLaneAria,
  buildRequestAria,
  buildRouterPixelGrid,
  formatRouterPct,
  statusLabelOf,
} from "./agent-router.a-model.js";
import { ChannelGlyph, LaneRing } from "./agent-router.b-wires.js";
import type {
  AgentIdentityProps,
  IncomingRequestCardProps,
  LaneQueuePanelProps,
  MeterBarProps,
  QueueTicketItemProps,
  RouterHubCardProps,
  RouterPixelMarkProps,
  SpecialistLaneColumnProps,
} from "./agent-router.types.js";
import {
  AR_CLS,
  arEmptySlotClass,
  arGlowGradient,
  arHubCardClass,
  arIncomingCardClass,
  arLaneBtnClass,
  arLaneWrapClass,
  arQueueCardClass,
  arQueueShellClass,
  arStatusPillClass,
} from "./agent-router.variants.js";

export function RouterPixelMark(p: RouterPixelMarkProps) {
  const { id, color, human = false, busy = false, size = 18, reducedMotion = false } = p;
  const box = { width: size, height: size };
  if (human) {
    return (
      <span
        aria-hidden="true"
        data-slot="ar-pixel-human"
        style={box}
        className={AR_CLS.pixelHuman}
      />
    );
  }
  const live = busy && !reducedMotion;
  return (
    <span aria-hidden="true" data-slot="ar-pixel-mark" style={box} className={AR_CLS.pixelGrid}>
      {buildRouterPixelGrid(id).map((lit, i) => {
        const delay = lit && live ? `${(i % 5) * 180}ms` : undefined;
        return (
          <span
            key={i}
            data-slot={lit && live ? "ar-pixel-busy" : undefined}
            style={{ backgroundColor: lit ? color : "transparent", animationDelay: delay }}
            className="rounded-[1px]"
          />
        );
      })}
    </span>
  );
}

function MeterBar({ label, pct, color }: MeterBarProps) {
  return (
    <div className="flex w-full flex-col gap-1">
      <div className="flex items-center justify-between text-[10px] leading-3 text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums">{pct}%</span>
      </div>
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-secondary">
        <div style={{ width: `${pct}%`, backgroundColor: color }} className={AR_CLS.meterFill} />
      </div>
    </div>
  );
}

function AgentIdentity({ agent, color, busy, reducedMotion }: AgentIdentityProps) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <RouterPixelMark id={agent.id} color={color} busy={busy} reducedMotion={reducedMotion} />
      <div className="min-w-0">
        <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
          {agent.name}
        </div>
        {agent.model ? (
          <div className="truncate text-[10px] leading-3 text-muted-foreground">{agent.model}</div>
        ) : null}
      </div>
    </div>
  );
}

export function IncomingRequestCard({ request, ctx, onSelect }: IncomingRequestCardProps) {
  const emptySize = ctx.layout === "lanes" ? "h-[124px] w-[224px]" : "min-h-[124px] w-full";
  if (!request) {
    return (
      <div data-slot="ar-incoming-empty" className={cn(arEmptySlotClass(ctx.surface), emptySize)}>
        <Inbox aria-hidden="true" size={16} className="mb-1 text-muted-foreground" />
        <span className="text-xs font-medium text-foreground">{ctx.labels.waitingSlot}</span>
        <span className="mt-0.5 text-[11px] text-muted-foreground">{ctx.labels.waitingHint}</span>
      </div>
    );
  }
  const copy = request.summary ?? request.body ?? ctx.labels.clickToInspect;
  return (
    <button
      type="button"
      data-slot="ar-incoming-card"
      aria-label={buildRequestAria(request, ctx.labels)}
      onClick={() => onSelect(request)}
      className={arIncomingCardClass(ctx.surface, ctx.layout)}
    >
      <div className="flex w-full items-center justify-between gap-1.5">
        <span className="inline-flex min-w-0 items-center gap-1 text-[11px] text-muted-foreground">
          <ChannelGlyph channel={request.channel} />
          <span className="truncate">{request.from}</span>
        </span>
        <span className={arStatusPillClass(request.status)}>
          {statusLabelOf(request.status, ctx.labels)}
        </span>
      </div>
      <span className="mt-1.5 line-clamp-1 text-[13px] leading-4 font-semibold text-foreground">
        {request.title}
      </span>
      <span className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted-foreground">{copy}</span>
      <span className="mt-auto pt-1 text-[10px] leading-3 text-muted-foreground">
        {ctx.labels.clickToInspect}
      </span>
    </button>
  );
}

export function RouterHubCard({ router, topo, ctx }: RouterHubCardProps) {
  const snap = buildHubSnapshot(router, topo.incoming, topo.latest, topo.targetName, ctx.labels);
  const glow = snap.isRouting ? arGlowGradient(snap.color) : undefined;
  const shimmer = snap.isRouting && !ctx.reducedMotion ? "ar-shimmer-text" : undefined;
  return (
    <div
      data-slot="ar-hub-card"
      data-routing={snap.isRouting ? "true" : "false"}
      className={arHubCardClass(ctx.surface, ctx.layout)}
    >
      {glow ? (
        <span
          aria-hidden="true"
          data-slot="ar-arrive-glow"
          style={{ backgroundImage: glow }}
          className={AR_CLS.arriveGlow}
        />
      ) : null}
      <div className="flex items-center justify-between gap-2">
        <AgentIdentity
          agent={router}
          color={snap.color}
          busy={snap.isRouting}
          reducedMotion={ctx.reducedMotion}
        />
        <span className={arStatusPillClass(snap.status)}>
          {statusLabelOf(snap.status, ctx.labels)}
        </span>
      </div>
      <div
        data-slot={shimmer}
        className="truncate text-[11px] leading-4 font-medium text-muted-foreground"
      >
        {snap.action}
      </div>
      <MeterBar label={ctx.labels.confidenceText(snap.pct)} pct={snap.pct} color={snap.color} />
      <div className="truncate text-[10px] leading-3 text-muted-foreground">
        {snap.dispatchLine}
      </div>
    </div>
  );
}

function QueueTicketItem({ request, ctx, onSelect }: QueueTicketItemProps) {
  const tags = request.tags?.slice(0, 3) ?? [];
  return (
    <button
      type="button"
      data-slot="ar-queue-card"
      data-request-id={request.id}
      aria-label={buildRequestAria(request, ctx.labels)}
      onClick={() => onSelect(request)}
      className={arQueueCardClass(ctx.surface)}
    >
      <div className="flex w-full items-start justify-between gap-1.5">
        <span className="line-clamp-1 text-xs leading-4 font-medium text-foreground">
          {request.title}
        </span>
        <span className="shrink-0 text-[10px] leading-4 font-medium text-muted-foreground tabular-nums">
          {formatRouterPct(request.confidence)}%
        </span>
      </div>
      <span className="inline-flex items-center gap-1 text-[11px] leading-4 text-muted-foreground">
        <ChannelGlyph channel={request.channel} />
        <span className="truncate">{request.from}</span>
      </span>
      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {tags.map((t) => (
            <span key={t.label} className={AR_CLS.tagPill}>
              {t.label}
            </span>
          ))}
        </div>
      ) : null}
    </button>
  );
}

function LaneQueuePanel({ queue, ctx, onSelect }: LaneQueuePanelProps) {
  const items = queue.map((req) => (
    <QueueTicketItem key={req.id} request={req} ctx={ctx} onSelect={onSelect} />
  ));
  return (
    <div data-slot="ar-queue-shell" className={arQueueShellClass(ctx.surface)}>
      <div className={AR_CLS.queueHead}>
        <span>{ctx.labels.queueTitle}</span>
        <span className="tabular-nums">{queue.length}</span>
      </div>
      {queue.length > 0 ? (
        <div className="flex flex-col gap-1.5 pb-3">{items}</div>
      ) : (
        <div className={AR_CLS.queueEmpty}>{ctx.labels.emptyQueue}</div>
      )}
      <div aria-hidden="true" className={AR_CLS.queueFade} />
    </div>
  );
}

export function SpecialistLaneColumn(p: SpecialistLaneColumnProps) {
  const { agent, color, queue, focused, dimmed, receiving, ctx } = p;
  const loadPct = Math.min(100, Math.round((queue.length / (agent.queueLimit || 5)) * 100));
  const busy = Boolean(agent.busy || receiving);
  const glow = receiving ? arGlowGradient(color) : undefined;
  return (
    <div
      data-slot="ar-lane"
      data-agent-id={agent.id}
      data-focused={focused ? "true" : "false"}
      data-dimmed={dimmed ? "true" : "false"}
      className={arLaneWrapClass(dimmed)}
    >
      <button
        type="button"
        data-slot="ar-lane-card"
        data-ar-lane-btn="true"
        aria-pressed={focused}
        aria-label={buildLaneAria(agent, queue.length, focused, ctx.labels)}
        onClick={() => p.onToggleFocus(agent.id)}
        className={arLaneBtnClass(ctx.surface, focused)}
      >
        {glow ? (
          <span
            aria-hidden="true"
            data-slot="ar-arrive-glow"
            style={{ backgroundImage: glow }}
            className={AR_CLS.arriveGlow}
          />
        ) : null}
        <div className="flex w-full items-center justify-between gap-2">
          <AgentIdentity
            agent={agent}
            color={color}
            busy={busy}
            reducedMotion={ctx.reducedMotion}
          />
          <LaneRing busy={busy} color={color} reducedMotion={ctx.reducedMotion} />
        </div>
        <MeterBar label={ctx.labels.queuedCount(queue.length)} pct={loadPct} color={color} />
      </button>
      <LaneQueuePanel queue={queue} ctx={ctx} onSelect={p.onSelectRequest} />
    </div>
  );
}
