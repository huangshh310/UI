"use client";

import { AlertTriangle, FileText } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { PermissionAnswerControls } from "./permission-request.controls.js";
import { getAgentInitials } from "./permission-request.logic.js";
import type {
  PermissionAgent,
  PermissionPreviewItem,
  PermissionRequestLabels,
  PermissionRisk,
  PermissionScope,
} from "./permission-request.types.js";

function PermissionHeader(props: {
  titleId: string;
  agent: PermissionAgent;
  action: string;
  target?: string;
  toolIcon?: React.ReactNode;
  risk: PermissionRisk;
  labels: PermissionRequestLabels;
}) {
  const { titleId, agent, action, target, toolIcon, risk, labels } = props;
  return (
    <header data-slot="permission-request-head">
      <span data-slot="permission-request-avatar" aria-hidden="true">
        {agent.avatar ?? getAgentInitials(agent.name)}
      </span>
      <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)]">
        <span
          id={titleId}
          data-slot="permission-request-title"
          className="[overflow-wrap:anywhere]"
        >
          <b dir="auto">{agent.name}</b> {labels.requestConnector} <b dir="auto">{action}</b>
        </span>
        {target && (
          <span
            title={target}
            className="flex min-w-0 items-center gap-1.5 overflow-hidden text-[12px] leading-4 whitespace-nowrap"
            style={{ color: "var(--pr-muted)" }}
          >
            {toolIcon && (
              <span aria-hidden="true" className="grid size-3 shrink-0 place-items-center">
                {toolIcon}
              </span>
            )}
            <span className="min-w-0 truncate" dir="auto">
              {target}
            </span>
          </span>
        )}
      </span>
      {risk !== "safe" && (
        <span data-slot="permission-request-risk" data-risk={risk}>
          <AlertTriangle aria-hidden="true" className="size-3 shrink-0" />
          <span>{risk === "destructive" ? labels.riskDestructive : labels.riskRisky}</span>
        </span>
      )}
    </header>
  );
}

function PreviewRowItem({ item, index }: { item: PermissionPreviewItem; index: number }) {
  return (
    <li
      data-slot="permission-request-item"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <span
        aria-hidden="true"
        className="grid size-4 shrink-0 place-items-center"
        style={{ color: "var(--pr-icon)" }}
      >
        {item.icon ?? <FileText className="size-3.5" />}
      </span>
      <span
        className="min-w-0 flex-1 truncate"
        style={{ color: "var(--pr-ink)" }}
        dir="auto"
        title={item.label}
      >
        {item.label}
      </span>
      {item.meta !== undefined && (
        <span
          className="shrink-0 whitespace-nowrap text-[12px]"
          style={{ color: "var(--pr-muted)" }}
        >
          {item.meta}
        </span>
      )}
    </li>
  );
}

interface PermissionPreviewSectionProps {
  previewId: string;
  title: string;
  items: readonly PermissionPreviewItem[];
  limit: number;
  labels: PermissionRequestLabels;
}

function PermissionPreviewSection(props: PermissionPreviewSectionProps) {
  const { previewId, title, items, limit, labels } = props;
  const [expanded, setExpanded] = useState(false);
  const safeLimit = Math.max(1, limit);
  const visible = expanded ? items : items.slice(0, safeLimit);
  const hiddenCount = Math.max(0, items.length - safeLimit);

  return (
    <section
      data-slot="permission-request-preview"
      data-open={expanded ? "true" : undefined}
      aria-labelledby={previewId}
    >
      <h4
        id={previewId}
        className="mx-1.5 mb-1 flex items-center gap-1.5 text-[12px] font-normal leading-4"
        style={{ color: "var(--pr-muted)" }}
      >
        <span className="min-w-0 [overflow-wrap:anywhere]" dir="auto">
          {title}
        </span>
        <span data-slot="permission-request-count">{items.length}</span>
      </h4>
      <ul
        data-slot="permission-request-list"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 展开超长列表变为可滚动容器，需要键盘聚焦以支持滚动
        tabIndex={expanded ? 0 : undefined}
        className="m-0 grid list-none grid-cols-[minmax(0,1fr)] p-0 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-[var(--pr-focus)]"
      >
        {visible.map((item, idx) => (
          <PreviewRowItem key={item.id} item={item} index={idx} />
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="mb-1 ml-8 cursor-pointer border-0 bg-transparent py-0.5 text-[12px] leading-4 transition-colors"
          style={{ color: "var(--pr-muted)" }}
        >
          {expanded ? labels.collapsePreview : labels.expandPreview(hiddenCount)}
        </button>
      )}
    </section>
  );
}

function handleAskKeyDown(
  event: KeyboardEvent<HTMLDivElement>,
  disabled: boolean | undefined,
  onDeny?: () => void,
  onAllow?: () => void,
) {
  if (disabled) return;
  if (event.key === "Escape" && onDeny) {
    event.preventDefault();
    onDeny();
  } else if (event.key === "Enter" && onAllow && !(event.target instanceof HTMLButtonElement)) {
    event.preventDefault();
    onAllow();
  }
}

export interface PermissionAskViewProps {
  baseId: string;
  agent: PermissionAgent;
  action: string;
  target?: string;
  toolIcon?: React.ReactNode;
  risk: PermissionRisk;
  reason?: string;
  preview: readonly PermissionPreviewItem[];
  previewTitle: string;
  previewLimit: number;
  scopes: readonly PermissionScope[];
  activeScope: PermissionScope;
  duration: number;
  disabled?: boolean;
  labels: PermissionRequestLabels;
  onScopeChange: (scope: PermissionScope) => void;
  onDeny?: () => void;
  onAllow?: () => void;
}

function PermissionAskBody(props: PermissionAskViewProps & { titleId: string; whyId: string }) {
  const hasPreview = props.preview.length > 0;
  return (
    <div data-slot="permission-request-body" data-has-preview={hasPreview ? "true" : "false"}>
      <PermissionHeader
        titleId={props.titleId}
        agent={props.agent}
        action={props.action}
        target={props.target}
        toolIcon={props.toolIcon}
        risk={props.risk}
        labels={props.labels}
      />
      {props.reason && (
        <p id={props.whyId} data-slot="permission-request-why" dir="auto">
          {props.reason}
        </p>
      )}
      {hasPreview && (
        <PermissionPreviewSection
          previewId={`${props.baseId}-preview`}
          title={props.previewTitle}
          items={props.preview}
          limit={props.previewLimit}
          labels={props.labels}
        />
      )}
    </div>
  );
}

export function PermissionAskView(props: PermissionAskViewProps) {
  const titleId = `${props.baseId}-title`;
  const whyId = `${props.baseId}-why`;

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 审批卡片监听 Esc 快捷拒绝与 Enter 快捷确认
    <div
      data-slot="permission-request-card"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 内联非模态审批卡片使用 role="dialog" 保留流式卡片布局
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={props.reason ? whyId : undefined}
      onKeyDown={(e) => handleAskKeyDown(e, props.disabled, props.onDeny, props.onAllow)}
    >
      <div data-slot="permission-request-ask">
        <PermissionAskBody {...props} titleId={titleId} whyId={whyId} />
        <PermissionAnswerControls
          scopes={props.scopes}
          activeScope={props.activeScope}
          duration={props.duration}
          risk={props.risk}
          disabled={props.disabled}
          labels={props.labels}
          onScopeChange={props.onScopeChange}
          onDeny={props.onDeny}
          onAllow={props.onAllow}
        />
      </div>
    </div>
  );
}
