"use client";

import { Clock, MoreHorizontal } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { getTaskPriorityText } from "./agent-task-card.a-model.js";
import {
  PrioritySignalBars,
  TaskAgentMark,
  TaskHexBadge,
  TaskProgressBar,
} from "./agent-task-card.b-marks.js";
import type {
  AgentTaskMenuItem,
  ComputedTaskAgent,
  TaskCardViewCtx,
  TaskExpandedHeaderProps,
  TaskFoldedViewProps,
  TaskMenuListProps,
  TaskMenuProps,
} from "./agent-task-card.types.js";
import {
  ATC_CLS,
  ATC_SPRING,
  atcFoldedBtnClass,
  atcMenuItemClass,
  attachTaskMenuDismiss,
  handleTaskMenuKey,
} from "./agent-task-card.variants.js";

function TaskMenuList({ items, label, onKeyDown, onPick, bindRef }: TaskMenuListProps) {
  return (
    <div
      role="menu"
      tabIndex={-1}
      data-slot="atc-menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={ATC_CLS.menuPopup}
    >
      {items.map((item, idx) => (
        <button
          key={item.id}
          ref={(el) => bindRef(idx, el)}
          type="button"
          role="menuitem"
          data-danger={item.danger ? "true" : undefined}
          onClick={() => onPick(item)}
          className={atcMenuItemClass(Boolean(item.danger))}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function TaskMenu({ items, label }: TaskMenuProps) {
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
    return attachTaskMenuDismiss(wrapRef.current, () => setOpen(false));
  }, [open]);

  if (items.length === 0) return null;
  const onPick = (item: AgentTaskMenuItem) => {
    item.onSelect?.();
    close();
  };
  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        data-slot="atc-menu-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
        className={ATC_CLS.menuBtn}
      >
        <MoreHorizontal size={15} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {open ? (
        <TaskMenuList
          items={items}
          label={label}
          onKeyDown={(event) => handleTaskMenuKey(event, itemRefs.current, close)}
          onPick={onPick}
          bindRef={(index, el) => {
            itemRefs.current[index] = el;
          }}
        />
      ) : null}
    </div>
  );
}

export function TaskExpandedHeader({ ctx, onCollapse }: TaskExpandedHeaderProps) {
  const { data, model, labels } = ctx;
  return (
    <div data-slot="atc-header" className={ATC_CLS.header}>
      <button
        type="button"
        data-slot="atc-collapse-btn"
        aria-expanded={true}
        aria-label={`${data.title}，${labels.collapseLabel}`}
        onClick={onCollapse}
        className={ATC_CLS.titleBtn}
      >
        <TaskHexBadge color={model.accentColor} icon={data.icon} />
        <span className={ATC_CLS.titleText}>{data.title}</span>
      </button>
      <TaskProgressBar
        percent={model.percent}
        live={model.hasLive}
        ariaLabel={labels.progressAria(model.percent)}
      />
      <TaskMenu items={data.menuItems ?? []} label={labels.menuLabel} />
    </div>
  );
}

export function TaskMetaList({ ctx }: { ctx: TaskCardViewCtx }) {
  const { model, labels } = ctx;
  const secondTerm = model.metaKind === "runtime" ? labels.runtimeLabel : labels.statusLabel;
  return (
    <dl data-slot="atc-meta" className={ATC_CLS.metaDl}>
      <dt className={ATC_CLS.metaDt}>{labels.priorityLabel}</dt>
      <dd data-slot="atc-meta-priority" className={ATC_CLS.metaDd}>
        <PrioritySignalBars priority={model.priority} />
        <span>{getTaskPriorityText(model.priority, labels)}</span>
      </dd>
      <dt className={ATC_CLS.metaDt}>{secondTerm}</dt>
      <dd data-slot="atc-meta-runtime" className={ATC_CLS.metaDd}>
        <Clock size={13} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-[#0190fe]" />
        <span className="truncate">{model.metaValue}</span>
      </dd>
    </dl>
  );
}

export function TaskAgentPills({ ctx }: { ctx: TaskCardViewCtx }) {
  if (ctx.model.agents.length === 0) return null;
  return (
    <ul data-slot="atc-agent-pills" className={ATC_CLS.pillsList}>
      {ctx.model.agents.map((agent) => (
        <li key={agent.id} data-slot="atc-agent-pill" className={ATC_CLS.pillItem}>
          <TaskAgentMark agent={agent} size={15} live={agent.isLive} />
          <span>{agent.name}</span>
        </li>
      ))}
    </ul>
  );
}

function FoldedAgentStack({ agents }: { agents: readonly ComputedTaskAgent[] }) {
  const visible = agents.slice(0, 3);
  const overflow = Math.max(0, agents.length - 3);
  return (
    <span aria-hidden="true" className={ATC_CLS.foldedStack}>
      {visible.map((agent, index) => (
        <span
          key={agent.id}
          data-slot="atc-folded-chip"
          className={ATC_CLS.foldedChip}
          style={{ zIndex: visible.length - index }}
        >
          <TaskAgentMark agent={agent} size={13} live={agent.isLive} />
        </span>
      ))}
      {overflow > 0 ? (
        <span data-slot="atc-folded-overflow" className={ATC_CLS.foldedOverflow}>
          +{overflow}
        </span>
      ) : null}
    </span>
  );
}

function FoldedSecondRow({ ctx, priorityText }: { ctx: TaskCardViewCtx; priorityText: string }) {
  const { model } = ctx;
  return (
    <span className={ATC_CLS.foldedBottom}>
      <span className={ATC_CLS.foldedMeta}>
        <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-foreground">
          <PrioritySignalBars priority={model.priority} />
          <span>{priorityText}</span>
        </span>
        <span className="inline-flex min-w-0 items-center gap-1 text-muted-foreground tabular-nums">
          <Clock
            size={12}
            strokeWidth={1.9}
            aria-hidden="true"
            className="shrink-0 text-[#0190fe]"
          />
          <span className="truncate">{model.metaValue}</span>
        </span>
      </span>
      <FoldedAgentStack agents={model.agents} />
    </span>
  );
}

export function TaskFoldedView({ ctx, foldedBtnRef, onExpand }: TaskFoldedViewProps) {
  const { data, model, labels, surface, idPrefix, reducedMotion } = ctx;
  const menuItems = data.menuItems ?? [];
  const hasMenu = menuItems.length > 0;
  const priorityText = getTaskPriorityText(model.priority, labels);
  const aria = labels.foldedAriaSummary(data.title, model.percent, priorityText, model.metaValue);

  return (
    <div data-slot="atc-folded-wrap" className="relative w-full max-w-[380px]">
      <motion.button
        ref={foldedBtnRef}
        type="button"
        data-slot="atc-folded"
        aria-expanded={false}
        aria-label={aria}
        layoutId={reducedMotion ? undefined : `${idPrefix}-shell`}
        transition={reducedMotion ? { duration: 0 } : ATC_SPRING}
        onClick={onExpand}
        className={atcFoldedBtnClass(surface)}
      >
        <span className={hasMenu ? ATC_CLS.foldedTopWithMenu : ATC_CLS.foldedTopPlain}>
          <TaskHexBadge color={model.accentColor} icon={data.icon} />
          <span className={ATC_CLS.titleText}>{data.title}</span>
          <span className="ml-auto shrink-0">
            <TaskProgressBar
              percent={model.percent}
              live={model.hasLive}
              ariaLabel={labels.progressAria(model.percent)}
            />
          </span>
        </span>
        <FoldedSecondRow ctx={ctx} priorityText={priorityText} />
      </motion.button>
      {hasMenu ? (
        <div className="absolute top-2.5 right-2.5 z-10">
          <TaskMenu items={menuItems} label={labels.menuLabel} />
        </div>
      ) : null}
    </div>
  );
}
