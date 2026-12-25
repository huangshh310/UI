"use client";

import { CornerDownRight, Cpu } from "lucide-react";
import { useMemo } from "react";
import {
  buildRelayPixelGrid,
  computeContextRatio,
  formatRelayTokens,
  resolveContextLevel,
  resolveInstanceStatusLabel,
} from "./context-relay.a-model.js";
import type {
  RelayInstance,
  RelayInstanceStatus,
  RelayViewContext,
} from "./context-relay.types.js";
import {
  CTXR_CLS,
  ctxrActivityClass,
  ctxrInstanceCardClass,
  ctxrMeterFillClass,
  ctxrStandbyCardClass,
  ctxrStatusPillClass,
} from "./context-relay.variants.js";

const RELAY_PIXEL_OFFSETS = [1, 4.2, 7.4] as const;

interface RelayPixelAvatarProps {
  instance: RelayInstance;
  live: boolean;
}

function RelayPixelAvatar({ instance, live }: RelayPixelAvatarProps) {
  const cells = useMemo(() => buildRelayPixelGrid(instance.id), [instance.id]);
  const fillColor = instance.color ?? "var(--ui-palette-blue)";

  if (instance.logo) {
    return (
      <span aria-hidden="true" data-slot="ctxr-avatar" className={CTXR_CLS.avatarBox}>
        <span className="inline-flex size-full items-center justify-center [&_svg]:size-3.5">
          {instance.logo}
        </span>
      </span>
    );
  }

  return (
    <span aria-hidden="true" data-slot="ctxr-avatar" className={CTXR_CLS.avatarBox}>
      <svg width={13} height={13} viewBox="0 0 11 11" aria-hidden="true" className="block shrink-0">
        {cells.map((active, idx) => {
          if (!active) return null;
          const row = Math.floor(idx / 3);
          const col = idx % 3;
          return (
            <rect
              key={idx}
              x={RELAY_PIXEL_OFFSETS[col]}
              y={RELAY_PIXEL_OFFSETS[row]}
              width={2.5}
              height={2.5}
              rx={0.5}
              fill={fillColor}
              data-slot={live ? "ctxr-pixel-live" : undefined}
              style={live ? { animationDelay: `${(row + col) * 150}ms` } : undefined}
            />
          );
        })}
      </svg>
    </span>
  );
}

export interface RelaySpinRingProps {
  reducedMotion: boolean;
}

export function RelaySpinRing({ reducedMotion }: RelaySpinRingProps) {
  return (
    <svg width={11} height={11} viewBox="0 0 14 14" aria-hidden="true" className="block shrink-0">
      <circle
        cx={7}
        cy={7}
        r={5}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.28}
        strokeWidth={1.6}
      />
      <circle
        data-slot={reducedMotion ? undefined : "ctxr-spin"}
        cx={7}
        cy={7}
        r={5}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray="10 22"
      />
    </svg>
  );
}

interface RelayStatusBadgeProps {
  status: RelayInstanceStatus;
  ctx: RelayViewContext;
}

function RelayStatusBadge({ status, ctx }: RelayStatusBadgeProps) {
  const text = resolveInstanceStatusLabel(status, ctx.labels);
  return (
    <output
      data-slot="ctxr-status-pill"
      data-status={status}
      className={ctxrStatusPillClass(status)}
    >
      {status === "working" ? <RelaySpinRing reducedMotion={ctx.reducedMotion} /> : null}
      <span>{text}</span>
    </output>
  );
}

interface RelayContextMeterProps {
  instance: RelayInstance;
  ctx: RelayViewContext;
}

function RelayContextMeter({ instance, ctx }: RelayContextMeterProps) {
  const ratio = computeContextRatio(instance.contextUsed, instance.contextLimit);
  const level = resolveContextLevel(instance.status, ratio, ctx.warnAt);
  const fillPct = Math.round(ratio * 1000) / 10;
  const warnPct = Math.round(ctx.warnAt * 100);
  const readout = `${formatRelayTokens(instance.contextUsed)} / ${formatRelayTokens(instance.contextLimit)}`;

  return (
    <div className="mt-2 flex items-center gap-2">
      <div
        data-slot="ctxr-meter-track"
        aria-label={ctx.labels.warnThresholdAria(warnPct)}
        className={CTXR_CLS.meterTrack}
      >
        <div
          data-slot="ctxr-meter-fill"
          data-level={level}
          className={ctxrMeterFillClass(level)}
          style={{ width: `${fillPct}%` }}
        />
        <span
          aria-hidden="true"
          data-slot="ctxr-warn-tick"
          className={CTXR_CLS.warnTick}
          style={{ left: `${warnPct}%` }}
        />
      </div>
      <output
        data-slot="ctxr-meter-readout"
        className="shrink-0 text-[11px] leading-3.5 text-muted-foreground tabular-nums"
      >
        {readout}
      </output>
    </div>
  );
}

export interface RelayInstanceCardProps {
  instance: RelayInstance;
  ctx: RelayViewContext;
}

export function RelayInstanceCard({ instance, ctx }: RelayInstanceCardProps) {
  const ratio = computeContextRatio(instance.contextUsed, instance.contextLimit);
  const level = resolveContextLevel(instance.status, ratio, ctx.warnAt);
  const isLive = instance.status === "working" || instance.status === "handing-off";
  const shimmer = instance.status === "working" && !ctx.reducedMotion;

  return (
    <article
      data-slot="ctxr-instance-card"
      data-instance-id={instance.id}
      data-status={instance.status}
      data-context-level={level}
      className={ctxrInstanceCardClass(ctx.surface, instance.status)}
    >
      <div className="flex items-start gap-2">
        <RelayPixelAvatar instance={instance} live={isLive && !ctx.reducedMotion} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
            {instance.name}
          </div>
          {instance.model ? (
            <div className="mt-0.5 flex items-center gap-1 truncate text-[11px] leading-3.5 text-muted-foreground">
              <Cpu aria-hidden="true" size={10} className="shrink-0" />
              <span className="truncate">{instance.model}</span>
            </div>
          ) : null}
        </div>
        <RelayStatusBadge status={instance.status} ctx={ctx} />
      </div>

      <p
        data-slot={shimmer ? "ctxr-shimmer-text" : "ctxr-activity-text"}
        className={ctxrActivityClass(instance.status)}
      >
        {instance.activity ?? resolveInstanceStatusLabel(instance.status, ctx.labels)}
      </p>

      <RelayContextMeter instance={instance} ctx={ctx} />

      <div className="mt-2 flex min-h-3.5 items-center gap-1 text-[11px] leading-3.5 text-muted-foreground">
        {instance.lastNote ? (
          <>
            <CornerDownRight aria-hidden="true" size={11} className="shrink-0" />
            <span className="truncate">{instance.lastNote}</span>
          </>
        ) : null}
      </div>
    </article>
  );
}

export interface RelayStandbyCardProps {
  ctx: RelayViewContext;
}

export function RelayStandbyCard({ ctx }: RelayStandbyCardProps) {
  return (
    <article data-slot="ctxr-standby-card" className={ctxrStandbyCardClass(ctx.surface)}>
      <span>{ctx.labels.standbyText}</span>
    </article>
  );
}
