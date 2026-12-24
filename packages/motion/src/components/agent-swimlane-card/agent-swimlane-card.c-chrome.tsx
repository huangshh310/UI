"use client";

import { ArrowLeftRight, Clock, ListChecks, MoreHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { buildSwimlaneFacts, resolveFoldedSummary } from "./agent-swimlane-card.a-model.js";
import { SwimlanePixelIcon } from "./agent-swimlane-card.b-lanes.js";
import type {
  SwimlaneFactIconProps,
  SwimlaneFactsGridProps,
  SwimlaneFoldedFooterProps,
  SwimlaneFoldedViewProps,
  SwimlaneHeaderProps,
  SwimlaneHexBadgeProps,
  SwimlaneMenuItem,
  SwimlaneMenuListProps,
  SwimlaneMenuProps,
  SwimlaneProgressBarProps,
} from "./agent-swimlane-card.types.js";
import {
  attachMenuDismiss,
  handleSwimlaneMenuKey,
  SWL_CHROME_CFG,
  SWL_CLS,
  swlFoldedBtnClass,
  swlMenuItemClass,
} from "./agent-swimlane-card.variants.js";

function SwimlaneHexBadge({ color, icon }: SwimlaneHexBadgeProps) {
  const style = { backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`, color };
  return (
    <span aria-hidden="true" className={SWL_CLS.hexBadge} style={style}>
      {icon ?? (
        <svg width={14} height={14} viewBox="0 0 16 16" fill="none">
          <path
            d={SWL_CHROME_CFG.hexPath}
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <circle cx={8} cy={8} r={2} fill="currentColor" />
        </svg>
      )}
    </span>
  );
}

function SwimlaneProgressBar({ percent, ariaLabel }: SwimlaneProgressBarProps) {
  const safe = Math.max(0, Math.min(100, percent));
  return (
    <span data-slot="swl-progress" className={SWL_CLS.progressWrap}>
      <progress value={safe} max={100} aria-label={ariaLabel} className="sr-only" />
      <span aria-hidden="true" className={SWL_CLS.progressTrack}>
        <span className="block h-full overflow-hidden rounded-full" style={{ width: `${safe}%` }}>
          <span className="block h-full w-16" style={{ background: SWL_CHROME_CFG.gradient }} />
        </span>
      </span>
      <span data-slot="swl-percent" className={SWL_CLS.percentText}>
        {safe}%
      </span>
    </span>
  );
}

function MenuList({ items, label, onKeyDown, onPick, bindRef }: SwimlaneMenuListProps) {
  return (
    <div
      role="menu"
      tabIndex={-1}
      data-slot="swl-menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={SWL_CLS.menuPopup}
    >
      {items.map((item, idx) => (
        <button
          key={item.id}
          ref={(el) => bindRef(idx, el)}
          type="button"
          role="menuitem"
          data-danger={item.danger ? "true" : undefined}
          onClick={() => onPick(item)}
          className={swlMenuItemClass(Boolean(item.danger))}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function SwimlaneMenu({ items, label }: SwimlaneMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    return attachMenuDismiss(wrapRef.current, () => setOpen(false));
  }, [open]);

  if (items.length === 0) return null;
  const onPick = (item: SwimlaneMenuItem) => {
    item.onSelect?.();
    close();
  };
  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        data-slot="swl-menu-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((p) => !p)}
        className={SWL_CLS.menuBtn}
      >
        <MoreHorizontal size={15} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {open ? (
        <MenuList
          items={items}
          label={label}
          onKeyDown={(e) => handleSwimlaneMenuKey(e, itemRefs.current, close)}
          onPick={onPick}
          bindRef={(i, el) => {
            itemRefs.current[i] = el;
          }}
        />
      ) : null}
    </div>
  );
}

export function SwimlaneHeader({ ctx, onCollapse }: SwimlaneHeaderProps) {
  const { data, model, labels } = ctx;
  const accent = data.accentColor ?? model.agents[0]?.color ?? "#0190fe";
  const label = `${data.title}，${labels.collapseLabel}`;
  return (
    <div data-slot="swl-header" className={SWL_CLS.header}>
      <button
        type="button"
        data-slot="swl-collapse-btn"
        aria-expanded={true}
        aria-label={label}
        onClick={onCollapse}
        className={SWL_CLS.titleBtn}
      >
        <SwimlaneHexBadge color={accent} icon={data.icon} />
        <span className={SWL_CLS.titleText}>{data.title}</span>
      </button>
      <SwimlaneProgressBar percent={model.percent} ariaLabel={labels.progressAria(model.percent)} />
      <SwimlaneMenu items={data.menuItems ?? []} label={labels.menuLabel} />
    </div>
  );
}

function FactIcon({ kind, priority }: SwimlaneFactIconProps) {
  const ip = SWL_CHROME_CFG.iconProps;
  if (kind === "runtime") return <Clock {...ip} className="shrink-0 text-[#0190fe]" />;
  if (kind === "handoffs")
    return <ArrowLeftRight {...ip} className="shrink-0 text-muted-foreground" />;
  if (kind === "steps") return <ListChecks {...ip} className="shrink-0 text-muted-foreground" />;
  const meta = SWL_CHROME_CFG.priorityMeta[priority];
  return (
    <svg width={13} height={14} viewBox="0 0 13 14" aria-hidden="true" className="shrink-0">
      {SWL_CHROME_CFG.signalHeights.map((h, i) => (
        <rect
          key={h}
          x={i * 3.4}
          y={14 - h}
          width={2.2}
          height={h}
          rx={0.7}
          fill={i < meta.bars ? meta.color : "var(--ui-border-strong)"}
        />
      ))}
    </svg>
  );
}

export function SwimlaneFactsGrid({ ctx }: SwimlaneFactsGridProps) {
  const priority = ctx.data.priority ?? "medium";
  return (
    <div data-slot="swl-facts" className={SWL_CLS.factsGrid}>
      {buildSwimlaneFacts(ctx).map((fact) => (
        <div key={fact.kind} data-slot={`swl-fact-${fact.kind}`} className={SWL_CLS.factRow}>
          <span className={SWL_CLS.factLabel}>
            <FactIcon kind={fact.kind} priority={priority} />
            <span className="truncate">{fact.label}</span>
          </span>
          <span className={SWL_CLS.factValue}>{fact.value}</span>
        </div>
      ))}
    </div>
  );
}

function FoldedFooter({ ctx, info }: SwimlaneFoldedFooterProps) {
  const { agents } = ctx.model;
  const { badge, isLive, activeText, runtime } = info;
  const textSlot = isLive ? "swl-folded-shimmer" : "swl-folded-status";
  return (
    <span className={SWL_CLS.foldedRow}>
      <span className={SWL_CLS.foldedMeta}>
        {badge ? (
          <SwimlanePixelIcon id={badge.id} color={badge.color} live={isLive} size={14} />
        ) : null}
        <span data-slot={textSlot} className="truncate font-medium text-muted-foreground">
          {activeText}
        </span>
        <span className={SWL_CLS.foldedClock}>
          <Clock size={12} strokeWidth={1.9} aria-hidden="true" className="text-[#0190fe]" />
          {runtime}
        </span>
      </span>
      <span aria-hidden="true" className={SWL_CLS.foldedStack}>
        {agents.map((a, i) => (
          <span
            key={a.id}
            data-slot="swl-folded-avatar"
            className={SWL_CLS.foldedAvatar}
            style={{ zIndex: agents.length - i }}
          >
            <SwimlanePixelIcon id={a.id} color={a.color} live={a.status === "working"} size={13} />
          </span>
        ))}
      </span>
    </span>
  );
}

export function SwimlaneFoldedView({ ctx, foldedBtnRef, onExpand }: SwimlaneFoldedViewProps) {
  const { data, model, labels, surface, idPrefix, reducedMotion } = ctx;
  const info = resolveFoldedSummary(ctx);
  const progressAria = labels.progressAria(model.percent);
  return (
    <motion.button
      ref={foldedBtnRef}
      type="button"
      data-slot="swl-folded"
      aria-expanded={false}
      aria-label={info.ariaLabel}
      layoutId={reducedMotion ? undefined : `${idPrefix}-shell`}
      transition={reducedMotion ? { duration: 0 } : SWL_CHROME_CFG.spring}
      onClick={onExpand}
      className={swlFoldedBtnClass(surface)}
    >
      <span className={SWL_CLS.foldedRow}>
        <span className="flex min-w-0 items-center gap-2">
          <SwimlaneHexBadge color={info.accent} icon={data.icon} />
          <span className={SWL_CLS.titleText}>{data.title}</span>
        </span>
        <SwimlaneProgressBar percent={model.percent} ariaLabel={progressAria} />
      </span>
      <FoldedFooter ctx={ctx} info={info} />
    </motion.button>
  );
}
