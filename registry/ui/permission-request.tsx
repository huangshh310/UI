// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Clock, FileText, XCircle } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const permissionRequestStyles = `
[data-slot="permission-request"] {
  --pr-card: var(--ui-card, #ffffff); --pr-tray: transparent; --pr-strong: var(--ui-foreground, #000000);
  --pr-ink: rgba(0,0,0,0.88); --pr-text: rgba(0,0,0,0.61); --pr-muted: rgba(0,0,0,0.45);
  --pr-icon: rgba(0,0,0,0.45); --pr-line: rgba(0,0,0,0.06); --pr-wash: rgba(0,0,0,0.03);
  --pr-fill: rgba(0,0,0,0.06); --pr-chip: #f5f5f5; --pr-track: #e6e6e6; --pr-ok-fg: #007d2e;
  --pr-warn-bg: rgba(255,156,0,0.16); --pr-warn-fg: #b25e00; --pr-danger-bg: rgba(245,43,0,0.1);
  --pr-danger-fg: #c4320a; --pr-primary: #171717; --pr-on-primary: #ffffff; --pr-focus: rgba(0,96,226,0.7);
  --pr-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --pr-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  position: relative; width: 100%; max-width: 400px; container: matt-pr / inline-size;
  font-size: 13px; line-height: 20px; color: var(--pr-text); text-align: left; font-variant-numeric: tabular-nums;
}
[data-slot="permission-request"][data-surface="classic"] {
  --pr-tray: #f0f0f0; --pr-ink: #171717; --pr-text: #6b6b6b; --pr-muted: #71717a; --pr-line: #ececec;
  --pr-ok-fg: #1e8a4f; --pr-warn-bg: #fff1e0; --pr-danger-bg: #fdecea;
  --pr-shadow: 0 0 0 1px var(--pr-line), 0 1px 2px rgba(0,0,0,0.04); --pr-ease: cubic-bezier(0.22, 1, 0.36, 1);
  max-width: 420px; padding: 4px; border-radius: 20px; background: var(--pr-tray); font-size: 14px; letter-spacing: -0.006em;
}
.dark [data-slot="permission-request"], [data-theme="dark"] [data-slot="permission-request"] {
  --pr-card: #1c1c1f; --pr-strong: #ffffff; --pr-ink: rgba(255,255,255,0.9); --pr-text: rgba(255,255,255,0.62);
  --pr-muted: rgba(255,255,255,0.48); --pr-icon: rgba(255,255,255,0.5); --pr-line: rgba(255,255,255,0.08);
  --pr-wash: rgba(255,255,255,0.04); --pr-fill: rgba(255,255,255,0.08); --pr-chip: #26262a; --pr-track: #1f1f22;
  --pr-ok-fg: #5fc88a; --pr-warn-bg: rgba(251,106,0,0.16); --pr-warn-fg: #ffb35c;
  --pr-danger-bg: rgba(255,53,35,0.17); --pr-danger-fg: #ff8a7a; --pr-primary: #ededed; --pr-on-primary: #111113;
  --pr-focus: rgba(77,141,255,0.8); --pr-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px 0 rgba(0,0,0,0.4);
}
.dark [data-slot="permission-request"][data-surface="classic"],
[data-theme="dark"] [data-slot="permission-request"][data-surface="classic"] {
  --pr-tray: #111113; --pr-ink: #ededed; --pr-text: #a1a1a6; --pr-muted: #8a8a92; --pr-line: #2a2a2e;
  --pr-warn-bg: #3a2610; --pr-danger-bg: #3b1c14; --pr-shadow: 0 0 0 1px var(--pr-line), 0 1px 2px rgba(0,0,0,0.4);
}
[data-slot="permission-request-card"] { overflow: hidden; border-radius: 10px; background: var(--pr-card); box-shadow: var(--pr-shadow); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-card"] { border-radius: 16px; background: transparent; box-shadow: none; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-body"] { border-radius: 16px; background: var(--pr-card); box-shadow: var(--pr-shadow); }
[data-slot="permission-request-body"][data-has-preview="false"] { padding-bottom: 14px; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-body"][data-has-preview="false"] { padding-bottom: 16px; }
[data-slot="permission-request-head"] { display: flex; align-items: center; gap: 10px; padding: 14px 14px 0 16px; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-head"] { gap: 12px; padding: 16px 16px 0; }
[data-slot="permission-request-avatar"] { display: grid; flex: none; place-items: center; width: 28px; height: 28px; border-radius: 7px; background: var(--pr-card); box-shadow: var(--pr-shadow); font-size: 11px; font-weight: 500; color: var(--pr-text); overflow: hidden; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-avatar"] { width: 32px; height: 32px; border-radius: 10px; font-size: 12px; font-weight: 600; }
[data-slot="permission-request-title"] b { font-weight: 500; color: var(--pr-strong); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-title"] b { font-weight: 600; color: var(--pr-ink); }
[data-slot="permission-request-risk"] { display: inline-flex; flex: none; align-self: flex-start; align-items: center; gap: 3px; height: 18px; margin-top: 1px; padding: 0 6px 0 4px; border-radius: 4px; background: var(--pr-warn-bg); font-size: 11px; font-weight: 500; line-height: 16px; color: var(--pr-warn-fg); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-risk"] { gap: 4px; height: 22px; padding: 0 8px 0 6px; border-radius: 999px; font-size: 12px; }
[data-slot="permission-request-risk"][data-risk="destructive"] { background: var(--pr-danger-bg); color: var(--pr-danger-fg); }
[data-slot="permission-request-why"] { margin: 12px 16px 0 54px; padding-left: 10px; border-left: 2px solid var(--pr-fill); font-size: 12px; line-height: 18px; color: var(--pr-text); white-space: pre-line; overflow-wrap: anywhere; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-why"] { margin-left: 60px; border-left-color: var(--pr-line); font-size: 13px; line-height: 19px; }
[data-slot="permission-request-preview"] { margin-top: 14px; padding: 12px 10px 4px; border-top: 0.5px solid var(--pr-line); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-preview"] { padding: 12px 8px 6px; border-top: 1px solid var(--pr-line); }
[data-slot="permission-request-count"] { display: grid; flex: none; place-items: center; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 4px; background: var(--pr-card); box-shadow: var(--pr-shadow); font-size: 10px; font-weight: 500; color: var(--pr-text); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-count"] { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 6px; background: var(--pr-chip); box-shadow: none; font-size: 11px; }
[data-slot="permission-request-preview"][data-open="true"] [data-slot="permission-request-list"] { max-height: 320px; overflow-y: auto; overscroll-behavior: contain; }
[data-slot="permission-request-item"] { display: flex; align-items: center; gap: 10px; min-height: 30px; padding: 0 6px; border-radius: 6px; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-item"] { min-height: 32px; padding: 0 8px; }
[data-slot="permission-request-answer"] { display: grid; gap: 12px; padding: 12px 16px 16px; border-top: 0.5px solid var(--pr-line); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-answer"] { padding: 12px 8px 8px; border-top: 0; }
[data-slot="permission-request-scopes"] { display: flex; gap: 8px; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-scopes"] { gap: 0; padding: 3px; border-radius: 12px; background: var(--pr-track); }
[data-slot="permission-request-scope"] { flex: 1; padding: 3px 8px; border: 0; border-radius: 6px; background: var(--pr-fill); font-size: 12px; font-weight: 500; line-height: 18px; color: var(--pr-text); text-align: center; white-space: nowrap; cursor: pointer; transition: color 180ms ease, background-color 180ms ease, box-shadow 180ms ease; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-scope"] { height: 30px; padding: 0 10px; border-radius: 9px; font-size: 13px; color: var(--pr-muted); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-scope"][aria-checked="false"] { background: transparent; }
[data-slot="permission-request-scope"][aria-checked="true"] { background: var(--pr-card); box-shadow: var(--pr-shadow); color: var(--pr-strong); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-scope"][aria-checked="true"] { background: var(--pr-card); box-shadow: 0 1px 2px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04); color: var(--pr-ink); }
[data-slot="permission-request-buttons"] { display: flex; justify-content: flex-end; gap: 8px; }
[data-slot="permission-request-btn"] { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 28px; padding: 0 8px 0 12px; border: 0; border-radius: 6px; background: var(--pr-card); box-shadow: var(--pr-shadow); font-size: 13px; font-weight: 500; color: var(--pr-ink); white-space: nowrap; cursor: pointer; transition: background-color 160ms ease, transform 120ms ease, opacity 160ms ease; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-btn"] { flex: 1; height: 40px; padding: 0 14px; border-radius: 12px; font-size: 14px; }
[data-slot="permission-request-btn"]:hover { background: var(--pr-wash); }
[data-slot="permission-request-btn"]:active { transform: scale(0.98); }
[data-slot="permission-request-btn"][data-primary="true"] { background: var(--pr-primary); box-shadow: none; color: var(--pr-on-primary); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-btn"][data-primary="true"] { flex: 1.4; }
[data-slot="permission-request-btn"][data-primary="true"]:hover { background: var(--pr-primary); opacity: 0.88; }
[data-slot="permission-request"][data-risk="destructive"] [data-slot="permission-request-btn"][data-primary="true"] { background: var(--pr-danger-fg); color: #ffffff; }
.dark [data-slot="permission-request"][data-risk="destructive"] [data-slot="permission-request-btn"][data-primary="true"],
[data-theme="dark"] [data-slot="permission-request"][data-risk="destructive"] [data-slot="permission-request-btn"][data-primary="true"] { background: #f04438; color: #ffffff; }
[data-slot="permission-request-kbd"] { display: grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 4px; background: var(--pr-fill); font-family: inherit; font-size: 10px; font-weight: 500; color: var(--pr-muted); }
[data-slot="permission-request-btn"][data-primary="true"] [data-slot="permission-request-kbd"] { background: rgba(255,255,255,0.16); color: rgba(255,255,255,0.76); }
.dark [data-slot="permission-request"]:not([data-risk="destructive"]) [data-slot="permission-request-btn"][data-primary="true"] [data-slot="permission-request-kbd"],
[data-theme="dark"] [data-slot="permission-request"]:not([data-risk="destructive"]) [data-slot="permission-request-btn"][data-primary="true"] [data-slot="permission-request-kbd"] { background: rgba(0,0,0,0.1); color: rgba(0,0,0,0.58); }
[data-slot="permission-request-result"] { position: relative; display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 10px 10px 10px 16px; width: 100%; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-result"] { gap: 12px; min-height: 60px; overflow: hidden; border-radius: 16px; background: var(--pr-card); box-shadow: var(--pr-shadow); }
[data-slot="permission-request-result"][data-kind="allowed"] [data-slot="permission-request-result-icon"] { color: var(--pr-ok-fg); }
[data-slot="permission-request-result"][data-kind="denied"] [data-slot="permission-request-result-icon"] { color: var(--pr-danger-fg); }
[data-slot="permission-request-result"][data-kind="expired"] [data-slot="permission-request-result-icon"] { color: var(--pr-muted); }
[data-slot="permission-request-ghost"] { flex: none; height: 28px; padding: 0 10px; border: 0; border-radius: 6px; background: transparent; font-size: 12px; font-weight: 500; color: var(--pr-text); cursor: pointer; transition: background-color 160ms ease, color 160ms ease; }
[data-slot="permission-request-ghost"]:hover { background: var(--pr-fill); color: var(--pr-ink); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-ghost"] { height: 32px; padding: 0 12px; border-radius: 999px; background: var(--pr-chip); font-size: 13px; color: var(--pr-ink); }
[data-slot="permission-request-drain"] { position: absolute; right: 0; bottom: 0; left: 0; height: 2px; background: var(--pr-wash); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-drain"] { height: 3px; background: var(--pr-chip); }
[data-slot="permission-request-drain"] > span { display: block; height: 100%; background: var(--pr-ok-fg); opacity: 0.7; transform-origin: left; transition: transform 900ms linear; }
[data-slot="permission-request"] button:focus-visible { outline: 2px solid var(--pr-focus); outline-offset: 2px; }
@container matt-pr (max-width: 340px) {
  [data-slot="permission-request-why"] { margin-left: 16px; }
  [data-slot="permission-request-scopes"] { gap: 4px; }
  [data-slot="permission-request-buttons"] > [data-slot="permission-request-btn"] { flex: 1; }
  [data-slot="permission-request-kbd"] { display: none; }
}
@media (hover: none) { [data-slot="permission-request-kbd"] { display: none; } }
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-pr-in { from { opacity: 0; transform: translateY(3px); } }
  @keyframes matt-pr-swap { from { opacity: 0; transform: translateY(2px); } }
  @keyframes matt-pr-pop { 0% { opacity: 0; transform: scale(0.5); } 60% { opacity: 1; transform: scale(1.12); } }
  [data-slot="permission-request-ask"], [data-slot="permission-request-item"] { animation: matt-pr-in 260ms var(--pr-ease) both; }
  [data-slot="permission-request-result"] { animation: matt-pr-in 300ms var(--pr-ease) both; }
  [data-slot="permission-request-result-icon"] { animation: matt-pr-pop 360ms var(--pr-ease) both; }
  [data-slot="permission-request-btn-label"] { animation: matt-pr-swap 220ms var(--pr-ease) both; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="permission-request"] *, [data-slot="permission-request"] *::before, [data-slot="permission-request"] *::after { animation: none !important; transition: none !important; }
}`;
export type PermissionRisk = "safe" | "risky" | "destructive";

export type PermissionScope = "once" | "timed" | "always";

export type PermissionRequestSurface = "clean" | "classic";

export interface PermissionAgent {
  name: string;
  model?: string;
  avatar?: ReactNode;
}

export interface PermissionPreviewItem {
  id: string;
  label: string;
  meta?: ReactNode;
  icon?: ReactNode;
}

export interface PermissionDecision {
  allow: boolean;
  scope: PermissionScope;
  at: number;
  until?: number;
}

/** 组件数据模型：单条权限审批请求，由使用者提供或经 adapter 从自有事件结构转换 */
export interface PermissionRequestData {
  agent: PermissionAgent;
  action: string;
  target?: string;
  toolIcon?: ReactNode;
  risk?: PermissionRisk;
  reason?: string;
  preview?: readonly PermissionPreviewItem[];
  previewTitle?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PermissionRequestLabels extends DataStateLabels {
  /** 请求标题连接词（默认："{agent} 请求 {action}" 中的 "请求"） */
  requestConnector: string;
  /** 风险徽章文案 */
  riskRisky: string;
  riskDestructive: string;
  /** 默认影响预览标题 */
  previewTitle: string;
  /** 展开其余预览项 */
  expandPreview: (hiddenCount: number) => string;
  /** 收起预览列表 */
  collapsePreview: string;
  /** 授权时长单选组无障碍名称 */
  scopeGroup: string;
  /** 授权时长选项标签 */
  scopeOnce: string;
  scopeAlways: string;
  durationMinutes: (minutes: number) => string;
  durationHours: (hours: number) => string;
  /** 破坏性操作提示 */
  destructiveHint: string;
  /** 操作按钮文案 */
  deny: string;
  allowOnce: string;
  allowTimed: (durationLabel: string) => string;
  allowAlways: string;
  /** 决策结果文案 */
  deniedHead: string;
  deniedNote: (agentName: string) => string;
  allowedAlwaysHead: string;
  allowedAlwaysNote: (agentName: string) => string;
  allowedOnceHead: string;
  allowedOnceNote: (time: string) => string;
  allowedTimedHead: (durationLabel: string) => string;
  allowedTimedNote: (minutes: number, untilTime: string) => string;
  expiredHead: string;
  expiredNote: (agentName: string) => string;
  /** 结果条动作按钮文案 */
  revoke: string;
  change: string;
  reRequest: string;
}

export interface PermissionRequestBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 预览默认展示条数阈值，默认 3 */
  previewLimit?: number;
  /** 可选授权时长范围 */
  scopes?: readonly PermissionScope[];
  /** 受控授权时长 */
  scope?: PermissionScope;
  /** 非受控初始授权时长，默认 "once" */
  defaultScope?: PermissionScope;
  /** 切换授权时长回调 */
  onScopeChange?: (scope: PermissionScope) => void;
  /** 限时授权分钟数，默认 60 */
  duration?: number;
  /** 受控审批决策 */
  decision?: PermissionDecision | null;
  /** 非受控初始审批决策 */
  defaultDecision?: PermissionDecision | null;
  /** 决策变化回调（允许、拒绝、撤销/更改均会触发） */
  onDecisionChange?: (decision: PermissionDecision | null) => void;
  /** 允许回调；与 onDecisionChange 均未提供时不渲染允许按钮 */
  onAllow?: (decision: PermissionDecision) => void;
  /** 拒绝回调；与 onDecisionChange 均未提供时不渲染拒绝按钮 */
  onDeny?: (decision: PermissionDecision) => void;
  /** 撤销/更改/重新请求回调；与 onDecisionChange 均未提供时不渲染重置按钮 */
  onReset?: () => void;
  /** 禁用审批操作 */
  disabled?: boolean;
  /** 当前时间戳（用于测试或外部时钟同步） */
  now?: number;
  /** 覆盖时间格式化（截止时间与允许时间） */
  formatDate?: (timestamp: number) => string;
  /** 视觉表面 */
  surface?: PermissionRequestSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<PermissionRequestLabels>;
}

export type PermissionRequestProps<TSource = PermissionRequestData> = PermissionRequestBaseProps &
  DataSourceProps<PermissionRequestData, TSource>;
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

interface PermissionAskViewProps {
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

function PermissionAskView(props: PermissionAskViewProps) {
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
function stepScopeRadio(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  scopes: readonly PermissionScope[],
  onChange: (scope: PermissionScope) => void,
  btnRefs: React.RefObject<(HTMLButtonElement | null)[]>,
) {
  const delta =
    event.key === "ArrowRight" || event.key === "ArrowDown"
      ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : 0;
  if (delta === 0 || scopes.length === 0) return;
  event.preventDefault();
  const nextIndex = (index + delta + scopes.length) % scopes.length;
  const next = scopes[nextIndex];
  if (!next) return;
  onChange(next);
  btnRefs.current[nextIndex]?.focus();
}

function ScopeRadioStrip(props: {
  scopes: readonly PermissionScope[];
  activeScope: PermissionScope;
  duration: number;
  disabled?: boolean;
  labels: PermissionRequestLabels;
  onScopeChange: (scope: PermissionScope) => void;
}) {
  const { scopes, activeScope, duration, disabled, labels, onScopeChange } = props;
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (scopes.length <= 1) return null;

  return (
    <div data-slot="permission-request-scopes" role="radiogroup" aria-label={labels.scopeGroup}>
      {scopes.map((item, idx) => {
        const checked = item === activeScope;
        return (
          <button
            key={item}
            ref={(node) => {
              btnRefs.current[idx] = node;
            }}
            type="button"
            disabled={disabled}
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 授权时长分段控件采用自定义按钮单选组
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            data-slot="permission-request-scope"
            data-scope={item}
            onClick={() => onScopeChange(item)}
            onKeyDown={(e) => stepScopeRadio(e, idx, scopes, onScopeChange, btnRefs)}
          >
            {formatScopeLabel(item, duration, labels)}
          </button>
        );
      })}
    </div>
  );
}

function AnswerActionButtons({
  activeScope,
  allowText,
  denyText,
  disabled,
  onDeny,
  onAllow,
}: {
  activeScope: PermissionScope;
  allowText: string;
  denyText: string;
  disabled?: boolean;
  onDeny?: () => void;
  onAllow?: () => void;
}) {
  return (
    <div data-slot="permission-request-buttons">
      {onDeny && (
        <button
          type="button"
          disabled={disabled}
          data-slot="permission-request-btn"
          onClick={onDeny}
        >
          <span>{denyText}</span>
          <kbd data-slot="permission-request-kbd">Esc</kbd>
        </button>
      )}
      {onAllow && (
        <button
          type="button"
          disabled={disabled}
          data-slot="permission-request-btn"
          data-primary="true"
          onClick={onAllow}
        >
          <span key={activeScope} data-slot="permission-request-btn-label">
            {allowText}
          </span>
          <kbd data-slot="permission-request-kbd">↵</kbd>
        </button>
      )}
    </div>
  );
}

interface PermissionAnswerControlsProps {
  scopes: readonly PermissionScope[];
  activeScope: PermissionScope;
  duration: number;
  risk: PermissionRisk;
  disabled?: boolean;
  labels: PermissionRequestLabels;
  onScopeChange: (scope: PermissionScope) => void;
  onDeny?: () => void;
  onAllow?: () => void;
}

function PermissionAnswerControls(props: PermissionAnswerControlsProps) {
  const { scopes, activeScope, duration, risk, disabled, labels, onScopeChange, onDeny, onAllow } =
    props;
  if (!onDeny && !onAllow) return null;

  return (
    <div data-slot="permission-request-answer">
      <ScopeRadioStrip
        scopes={scopes}
        activeScope={activeScope}
        duration={duration}
        disabled={disabled}
        labels={labels}
        onScopeChange={onScopeChange}
      />
      {risk === "destructive" && (
        <p className="-mt-1.5 m-0 text-[11px] leading-4" style={{ color: "var(--pr-muted)" }}>
          {labels.destructiveHint}
        </p>
      )}
      <AnswerActionButtons
        activeScope={activeScope}
        allowText={formatAllowButtonLabel(activeScope, duration, labels)}
        denyText={labels.deny}
        disabled={disabled}
        onDeny={onDeny}
        onAllow={onAllow}
      />
    </div>
  );
}
const DEFAULT_SCOPES: readonly PermissionScope[] = ["once", "timed", "always"];

const DEFAULT_PERMISSION_REQUEST_LABELS: PermissionRequestLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待审批请求",
  requestConnector: "请求",
  riskRisky: "有风险",
  riskDestructive: "破坏性",
  previewTitle: "将执行的操作",
  expandPreview: (count) => `展开其余 ${count} 项`,
  collapsePreview: "收起",
  scopeGroup: "授权时长",
  scopeOnce: "仅本次",
  scopeAlways: "始终允许",
  durationMinutes: (mins) => `${mins} 分钟`,
  durationHours: (hours) => `${hours} 小时`,
  destructiveHint: "破坏性操作不支持永久允许",
  deny: "拒绝",
  allowOnce: "仅允许本次",
  allowTimed: (durationLabel) => `允许 ${durationLabel}`,
  allowAlways: "始终允许",
  deniedHead: "已拒绝",
  deniedNote: (agent) => `已通知 ${agent} 取消此操作`,
  allowedAlwaysHead: "已始终允许",
  allowedAlwaysNote: (agent) => `${agent} 后续不再询问此操作`,
  allowedOnceHead: "已允许本次",
  allowedOnceNote: (time) => `于 ${time} · 不延续至下次`,
  allowedTimedHead: (durationLabel) => `已允许 ${durationLabel}`,
  allowedTimedNote: (mins, until) => `剩余 ${mins} 分钟 · 截止 ${until}`,
  expiredHead: "授权已过期",
  expiredNote: (agent) => `${agent} 将重新发起请求`,
  revoke: "撤销",
  change: "更改",
  reRequest: "重新请求",
};

function resolveAvailableScopes(
  scopes: readonly PermissionScope[] | undefined,
  risk: PermissionRisk,
): PermissionScope[] {
  const source = scopes && scopes.length > 0 ? scopes : DEFAULT_SCOPES;
  const deduped: PermissionScope[] = [];
  for (const item of source) {
    if (risk === "destructive" && item === "always") continue;
    if (!deduped.includes(item)) deduped.push(item);
  }
  return deduped.length > 0 ? deduped : ["once"];
}

function formatDurationLabel(minutes: number, labels: PermissionRequestLabels): string {
  const safe = Math.max(1, Math.round(minutes));
  if (safe % 60 === 0) return labels.durationHours(safe / 60);
  return labels.durationMinutes(safe);
}

function formatScopeLabel(
  scope: PermissionScope,
  duration: number,
  labels: PermissionRequestLabels,
): string {
  if (scope === "once") return labels.scopeOnce;
  if (scope === "timed") return formatDurationLabel(duration, labels);
  return labels.scopeAlways;
}

function formatAllowButtonLabel(
  scope: PermissionScope,
  duration: number,
  labels: PermissionRequestLabels,
): string {
  if (scope === "once") return labels.allowOnce;
  if (scope === "timed") return labels.allowTimed(formatDurationLabel(duration, labels));
  return labels.allowAlways;
}

const DEFAULT_CLOCK_FORMATTER = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function formatClockTime(timestamp: number, formatDate?: (timestamp: number) => string): string {
  if (formatDate) return formatDate(timestamp);
  return DEFAULT_CLOCK_FORMATTER.format(new Date(timestamp));
}

function getAgentInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase();
}

interface ResolvedResultCopy {
  kind: "allowed" | "denied" | "expired";
  head: string;
  note: string;
  button: string;
  drainFraction: number | null;
}

function resolveTimedDecisionCopy(
  decision: PermissionDecision,
  agentName: string,
  duration: number,
  now: number,
  labels: PermissionRequestLabels,
  formatDate?: (timestamp: number) => string,
): ResolvedResultCopy {
  const totalMs = Math.max(1000, (decision.until ?? decision.at + duration * 60_000) - decision.at);
  const until = decision.until ?? decision.at + totalMs;
  const remainingMs = until - now;
  if (remainingMs <= 0) {
    return {
      kind: "expired",
      head: labels.expiredHead,
      note: labels.expiredNote(agentName),
      button: labels.reRequest,
      drainFraction: null,
    };
  }
  const clampedRemaining = Math.min(totalMs, remainingMs);
  const mins = Math.max(1, Math.ceil(clampedRemaining / 60_000));
  return {
    kind: "allowed",
    head: labels.allowedTimedHead(formatDurationLabel(duration, labels)),
    note: labels.allowedTimedNote(mins, formatClockTime(until, formatDate)),
    button: labels.revoke,
    drainFraction: Math.min(1, Math.max(0, clampedRemaining / totalMs)),
  };
}

function resolveDecisionCopy(
  decision: PermissionDecision,
  agentName: string,
  duration: number,
  now: number,
  labels: PermissionRequestLabels,
  formatDate?: (timestamp: number) => string,
): ResolvedResultCopy {
  if (!decision.allow) {
    return {
      kind: "denied",
      head: labels.deniedHead,
      note: labels.deniedNote(agentName),
      button: labels.change,
      drainFraction: null,
    };
  }
  if (decision.scope === "always") {
    return {
      kind: "allowed",
      head: labels.allowedAlwaysHead,
      note: labels.allowedAlwaysNote(agentName),
      button: labels.revoke,
      drainFraction: null,
    };
  }
  if (decision.scope === "once") {
    return {
      kind: "allowed",
      head: labels.allowedOnceHead,
      note: labels.allowedOnceNote(formatClockTime(decision.at, formatDate)),
      button: labels.change,
      drainFraction: null,
    };
  }
  return resolveTimedDecisionCopy(decision, agentName, duration, now, labels, formatDate);
}
function ResultStatusIcon({ kind }: { kind: "allowed" | "denied" | "expired" }) {
  if (kind === "allowed") return <CheckCircle2 aria-hidden="true" className="size-4" />;
  if (kind === "denied") return <XCircle aria-hidden="true" className="size-4" />;
  return <Clock aria-hidden="true" className="size-4" />;
}

interface PermissionResultViewProps {
  decision: PermissionDecision;
  agentName: string;
  action: string;
  duration: number;
  now: number;
  disabled?: boolean;
  labels: PermissionRequestLabels;
  formatDate?: (timestamp: number) => string;
  onReset?: () => void;
}

function PermissionResultView(props: PermissionResultViewProps) {
  const { decision, agentName, action, duration, now, disabled, labels, formatDate, onReset } =
    props;
  const copy = resolveDecisionCopy(decision, agentName, duration, now, labels, formatDate);

  return (
    <div data-slot="permission-request-card">
      <output data-slot="permission-request-result" data-kind={copy.kind}>
        <span
          data-slot="permission-request-result-icon"
          className="grid size-4 shrink-0 place-items-center"
        >
          <ResultStatusIcon kind={copy.kind} />
        </span>
        <span className="grid min-w-0 flex-1">
          <span
            className="truncate font-medium"
            style={{ color: "var(--pr-strong)" }}
            title={`${copy.head} · ${action}`}
          >
            {copy.head}
            <span className="font-normal" style={{ color: "var(--pr-muted)" }}>
              {" · "}
              <span dir="auto">{action}</span>
            </span>
          </span>
          <span className="truncate text-[12px] leading-4" style={{ color: "var(--pr-muted)" }}>
            {copy.note}
          </span>
        </span>
        {onReset && (
          <button
            type="button"
            disabled={disabled}
            data-slot="permission-request-ghost"
            onClick={onReset}
          >
            {copy.button}
          </button>
        )}
        {copy.drainFraction !== null && (
          <span data-slot="permission-request-drain" aria-hidden="true">
            <span style={{ transform: `scaleX(${copy.drainFraction.toFixed(4)})` }} />
          </span>
        )}
      </output>
    </div>
  );
}
function usePermissionClock(
  externalNow: number | undefined,
  decision: PermissionDecision | null,
): number {
  const [tickNow, setTickNow] = useState(() => Date.now());
  const needsTick =
    externalNow === undefined &&
    decision !== null &&
    decision.allow &&
    decision.scope === "timed" &&
    decision.until !== undefined &&
    tickNow < decision.until;

  useEffect(() => {
    if (!needsTick) return;
    const timer = window.setInterval(() => setTickNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [needsTick]);

  return externalNow ?? tickNow;
}

function extractRootProps<TSource>(props: PermissionRequestProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    previewLimit: _pl,
    scopes: _sc,
    scope: _s,
    defaultScope: _ds,
    onScopeChange: _osc,
    duration: _du,
    decision: _de,
    defaultDecision: _dd,
    onDecisionChange: _odc,
    onAllow: _oa,
    onDeny: _od,
    onReset: _or,
    disabled: _dis,
    now: _n,
    formatDate: _fd,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function buildDecisionActions(
  props: PermissionRequestBaseProps,
  activeScope: PermissionScope,
  duration: number,
  commitDecision: (next: PermissionDecision | null) => void,
) {
  const onAllow =
    props.onAllow || props.onDecisionChange
      ? () => {
          const at = props.now ?? Date.now();
          const until = activeScope === "timed" ? at + Math.max(1, duration) * 60_000 : undefined;
          const next: PermissionDecision = { allow: true, scope: activeScope, at, until };
          props.onAllow?.(next);
          commitDecision(next);
        }
      : undefined;

  const onDeny =
    props.onDeny || props.onDecisionChange
      ? () => {
          const next: PermissionDecision = {
            allow: false,
            scope: activeScope,
            at: props.now ?? Date.now(),
          };
          props.onDeny?.(next);
          commitDecision(next);
        }
      : undefined;

  const onReset =
    props.onReset || props.onDecisionChange
      ? () => {
          props.onReset?.();
          commitDecision(null);
        }
      : undefined;

  return { onAllow, onDeny, onReset };
}

function usePermissionController(
  props: PermissionRequestBaseProps,
  data: PermissionRequestData | undefined,
) {
  const risk = data?.risk ?? "risky";
  const duration = props.duration ?? 60;
  const availableScopes = useMemo(
    () => resolveAvailableScopes(props.scopes, risk),
    [props.scopes, risk],
  );
  const [internalScope, setInternalScope] = useState<PermissionScope>(props.defaultScope ?? "once");
  const [internalDecision, setInternalDecision] = useState<PermissionDecision | null>(
    props.defaultDecision ?? null,
  );

  const rawScope = props.scope ?? internalScope;
  const activeScope = availableScopes.includes(rawScope) ? rawScope : availableScopes[0]!;
  const activeDecision = props.decision !== undefined ? props.decision : internalDecision;
  const currentNow = usePermissionClock(props.now, activeDecision);

  const updateScope = (next: PermissionScope) => {
    if (props.scope === undefined) setInternalScope(next);
    props.onScopeChange?.(next);
  };

  const commitDecision = (next: PermissionDecision | null) => {
    if (props.decision === undefined) setInternalDecision(next);
    props.onDecisionChange?.(next);
  };

  const actions = buildDecisionActions(props, activeScope, duration, commitDecision);

  return {
    risk,
    duration,
    availableScopes,
    activeScope,
    activeDecision,
    currentNow,
    updateScope,
    ...actions,
  };
}

interface PermissionCardContentProps {
  props: PermissionRequestBaseProps;
  data: PermissionRequestData;
  ctrl: ReturnType<typeof usePermissionController>;
  baseId: string;
  labels: PermissionRequestLabels;
}

function PermissionCardContent({ props, data, ctrl, baseId, labels }: PermissionCardContentProps) {
  if (ctrl.activeDecision) {
    return (
      <PermissionResultView
        decision={ctrl.activeDecision}
        agentName={data.agent.name}
        action={data.action}
        duration={ctrl.duration}
        now={ctrl.currentNow}
        disabled={props.disabled}
        labels={labels}
        formatDate={props.formatDate}
        onReset={ctrl.onReset}
      />
    );
  }
  return (
    <PermissionAskView
      baseId={baseId}
      agent={data.agent}
      action={data.action}
      target={data.target}
      toolIcon={data.toolIcon}
      risk={ctrl.risk}
      reason={data.reason}
      preview={data.preview ?? []}
      previewTitle={data.previewTitle ?? labels.previewTitle}
      previewLimit={props.previewLimit ?? 3}
      scopes={ctrl.availableScopes}
      activeScope={ctrl.activeScope}
      duration={ctrl.duration}
      disabled={props.disabled}
      labels={labels}
      onScopeChange={ctrl.updateScope}
      onDeny={ctrl.onDeny}
      onAllow={ctrl.onAllow}
    />
  );
}

export function PermissionRequest<TSource = PermissionRequestData>(
  props: PermissionRequestProps<TSource>,
) {
  const baseId = useId();
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, adapted === undefined);
  const surface = props.surface ?? "clean";
  const labels = useMemo(
    () => ({ ...DEFAULT_PERMISSION_REQUEST_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctrl = usePermissionController(props, adapted);

  return (
    <div
      aria-busy={status === "loading" || undefined}
      data-slot="permission-request"
      data-surface={surface}
      data-status={status}
      data-risk={ctrl.risk}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractRootProps(props)}
    >
      <style>{permissionRequestStyles}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
        className="rounded-2xl border border-solid border-border/80 bg-card p-4"
      >
        {adapted && (
          <PermissionCardContent
            props={props}
            data={adapted}
            ctrl={ctrl}
            baseId={baseId}
            labels={labels}
          />
        )}
      </DataState>
    </div>
  );
}
