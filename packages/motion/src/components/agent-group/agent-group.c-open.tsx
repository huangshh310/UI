"use client";

import { ArrowRight, X } from "lucide-react";
import { motion } from "motion/react";
import { type RefObject, useEffect, useRef } from "react";
import {
  AGP_SCROLL_THRESHOLD,
  attachOpenCardEvents,
  resolveAgentState,
  resolveGroupMember,
  resolveStateLabel,
} from "./agent-group.a-model.js";
import { GroupAgentFace, GroupStateGlyph } from "./agent-group.b-avatar.js";
import type {
  AgentGroupData,
  AgentGroupSurface,
  GroupAgent,
  GroupMessage,
  OpenPanelContext,
} from "./agent-group.types.js";
import {
  AGP_CLS,
  AGP_SPRING,
  agpBranchLineClass,
  agpCardClass,
  agpRowClass,
  agpTreeScrollClass,
} from "./agent-group.variants.js";

const MSG_EASE = [0.22, 1, 0.36, 1] as const;

function useOpenCardBindings(
  cardRef: RefObject<HTMLDivElement | null>,
  closeBtnRef: RefObject<HTMLButtonElement | null>,
  onFold: () => void,
) {
  useEffect(() => {
    closeBtnRef.current?.focus();
  }, [closeBtnRef]);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    return attachOpenCardEvents(
      card,
      (target) => Boolean(target && closeBtnRef.current?.contains(target)),
      onFold,
    );
  }, [cardRef, closeBtnRef, onFold]);
}

interface OpenCardHeaderProps {
  data: AgentGroupData;
  workingCount: number;
  ctx: OpenPanelContext;
  closeBtnRef: RefObject<HTMLButtonElement | null>;
  onFold: () => void;
}

function OpenCardHeader({ data, workingCount, ctx, closeBtnRef, onFold }: OpenCardHeaderProps) {
  const { lead } = data;
  return (
    <div data-slot="agp-open-header" className={AGP_CLS.openHeader}>
      <GroupAgentFace
        agent={lead}
        size={24}
        layoutId={`${ctx.idPrefix}-avatar-${lead.id}`}
        live={resolveAgentState(lead.state) === "working"}
        reducedMotion={ctx.reducedMotion}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-5 font-medium text-foreground">
          {data.title}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] leading-4 text-muted-foreground">
          <span className="truncate">{ctx.labels.leadSummary(lead.name, data.agents.length)}</span>
          {workingCount > 0 ? (
            <span className={AGP_CLS.workingBadge}>{ctx.labels.workingBadge(workingCount)}</span>
          ) : null}
        </div>
      </div>
      <button
        ref={closeBtnRef}
        type="button"
        aria-label={ctx.labels.collapseLabel}
        onClick={onFold}
        className={AGP_CLS.closeBtn}
      >
        <X size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

interface AgentTreeRowProps {
  agent: GroupAgent;
  isFirst: boolean;
  isLast: boolean;
  scrollable: boolean;
  sharedLayoutId?: string;
  ctx: OpenPanelContext;
}

function AgentTreeRow({
  agent,
  isFirst,
  isLast,
  scrollable,
  sharedLayoutId,
  ctx,
}: AgentTreeRowProps) {
  const state = resolveAgentState(agent.state);
  const label = resolveStateLabel(state, ctx.labels);
  return (
    <li data-slot="agp-agent-row" data-state={state} className={agpRowClass(state === "queued")}>
      <span aria-hidden="true" className={agpBranchLineClass(isFirst && !scrollable)} />
      {!isLast ? <span aria-hidden="true" className={AGP_CLS.trunkLine} /> : null}
      <GroupAgentFace
        agent={agent}
        size={20}
        layoutId={sharedLayoutId}
        live={state === "working"}
        reducedMotion={ctx.reducedMotion}
      />
      <span className="shrink-0 text-xs leading-4 font-medium text-foreground">{agent.name}</span>
      <span
        data-slot={state === "working" ? "agp-task-working" : "agp-task"}
        title={agent.task}
        className="min-w-0 flex-1 truncate text-xs leading-4 text-muted-foreground"
      >
        {agent.task ?? ""}
      </span>
      <GroupStateGlyph state={state} label={label} reducedMotion={ctx.reducedMotion} />
    </li>
  );
}

interface AgentTreeListProps {
  data: AgentGroupData;
  visibleIds: ReadonlySet<string>;
  ctx: OpenPanelContext;
}

function AgentTreeList({ data, visibleIds, ctx }: AgentTreeListProps) {
  if (data.agents.length === 0) {
    return (
      <p className="m-0 px-3 pt-1.5 pb-4 text-xs leading-4 text-muted-foreground">
        {ctx.labels.emptyAgents(data.lead.name)}
      </p>
    );
  }
  const scrollable = data.agents.length > AGP_SCROLL_THRESHOLD;
  return (
    <div className="relative px-3 pb-1">
      <ul
        data-slot="agp-agent-list"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 超过 8 项时允许键盘聚焦滚动子智能体列表
        tabIndex={scrollable ? 0 : undefined}
        aria-label={ctx.labels.leadSummary(data.lead.name, data.agents.length)}
        className={agpTreeScrollClass(scrollable)}
      >
        {data.agents.map((agent, idx) => (
          <AgentTreeRow
            key={agent.id}
            agent={agent}
            isFirst={idx === 0}
            isLast={idx === data.agents.length - 1}
            scrollable={scrollable}
            sharedLayoutId={
              visibleIds.has(agent.id) ? `${ctx.idPrefix}-avatar-${agent.id}` : undefined
            }
            ctx={ctx}
          />
        ))}
      </ul>
      {scrollable ? <span aria-hidden="true" className={AGP_CLS.scrollFade} /> : null}
    </div>
  );
}

interface MessageActorProps {
  agent: GroupAgent;
  reducedMotion: boolean;
}

function MessageActor({ agent, reducedMotion }: MessageActorProps) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1 font-medium">
      <GroupAgentFace agent={agent} size={16} reducedMotion={reducedMotion} />
      <span className="truncate">{agent.name}</span>
    </span>
  );
}

interface LatestMessageCardProps {
  message: GroupMessage;
  data: AgentGroupData;
  ctx: OpenPanelContext;
}

function LatestMessageCard({ message, data, ctx }: LatestMessageCardProps) {
  const sender = resolveGroupMember(message.from, data.lead, data.agents);
  const receiver = resolveGroupMember(message.to, data.lead, data.agents);
  return (
    <div data-slot="agp-message-card" className={AGP_CLS.messageCard}>
      <motion.div
        key={`${message.from}-${message.to}-${message.text}`}
        initial={ctx.reducedMotion ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: ctx.reducedMotion ? 0 : 0.24, ease: MSG_EASE }}
      >
        <div
          aria-label={ctx.labels.messageDirectionLabel(sender.name, receiver.name)}
          className="flex min-w-0 items-center gap-1.5 text-[11px] leading-4 text-foreground"
        >
          <MessageActor agent={sender} reducedMotion={ctx.reducedMotion} />
          <ArrowRight
            size={11}
            strokeWidth={1.8}
            aria-hidden="true"
            className="shrink-0 text-muted-foreground"
          />
          <MessageActor agent={receiver} reducedMotion={ctx.reducedMotion} />
        </div>
        <p
          title={message.text}
          className="m-0 mt-1 truncate text-xs leading-4 text-muted-foreground"
        >
          {message.text}
        </p>
      </motion.div>
    </div>
  );
}

export interface AgentGroupOpenPanelProps {
  data: AgentGroupData;
  workingCount: number;
  visibleIds: ReadonlySet<string>;
  surface: AgentGroupSurface;
  ctx: OpenPanelContext;
  onFold: () => void;
}

export function AgentGroupOpenPanel({
  data,
  workingCount,
  visibleIds,
  surface,
  ctx,
  onFold,
}: AgentGroupOpenPanelProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  useOpenCardBindings(cardRef, closeBtnRef, onFold);
  return (
    <motion.div
      ref={cardRef}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 展开态智能体编组浮层使用 group 承载无障碍名称
      role="group"
      aria-label={data.title}
      data-slot="agp-open-card"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : AGP_SPRING}
      className={agpCardClass(surface)}
    >
      <OpenCardHeader
        data={data}
        workingCount={workingCount}
        ctx={ctx}
        closeBtnRef={closeBtnRef}
        onFold={onFold}
      />
      <AgentTreeList data={data} visibleIds={visibleIds} ctx={ctx} />
      {data.message ? <LatestMessageCard message={data.message} data={data} ctx={ctx} /> : null}
    </motion.div>
  );
}
