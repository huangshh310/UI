"use client";

/**
 * AgentInbox：按「需要你 / 运行中 / 已完成」分栏的智能体任务收件箱。
 * 卡片可展开最近步骤；批准或拒绝先显示确认徽标，再以滑入动画移入已完成，重试移回运行中。
 */
import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { AgentInboxBoard, AgentInboxHeader, AgentInboxList } from "./agent-inbox.parts.js";
import type { AgentInboxProps, AgentInboxView } from "./agent-inbox.types.js";
import {
  AGENT_INBOX_CSS,
  AGENT_INBOX_STYLE_ID,
  agentInboxVariants,
} from "./agent-inbox.variants.js";
import { useAgentInbox } from "./use-agent-inbox.js";

export const AgentInbox = ({
  tasks,
  title = "智能体收件箱",
  crumb = "Agents",
  view,
  defaultView = "board",
  onViewChange,
  onApprove,
  onReject,
  onRetry,
  onOpen,
  className,
  ...props
}: AgentInboxProps) => {
  const landmarkId = useId();
  const state = useAgentInbox(tasks, defaultView, { onApprove, onReject, onRetry, onOpen });
  const activeView = view ?? state.innerView;

  const changeView = (next: AgentInboxView) => {
    if (view === undefined) state.setInnerView(next);
    onViewChange?.(next);
  };

  const listProps = {
    tasks: state.resolved,
    expandedIds: state.expanded,
    enteringIds: state.entering,
    confirming: state.confirming,
    actions: state.actions,
  };

  return (
    <section
      data-slot="agent-inbox"
      aria-label={`${title} ${landmarkId}`}
      className={cn(agentInboxVariants(), className)}
      {...props}
    >
      <style id={AGENT_INBOX_STYLE_ID}>{AGENT_INBOX_CSS}</style>
      <AgentInboxHeader title={title} crumb={crumb} view={activeView} onViewChange={changeView} />
      {activeView === "board" ? (
        <AgentInboxBoard {...listProps} />
      ) : (
        <AgentInboxList {...listProps} />
      )}
    </section>
  );
};
