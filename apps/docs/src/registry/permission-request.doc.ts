import type { ComponentDoc } from "./registry.types";

export const PERMISSION_REQUEST_DOC: ComponentDoc = {
  slug: "permission-request",
  name: "Permission Request",
  category: "ai",
  registryName: "permission-request",
  createdAt: "2026-12-18",
  description:
    "Agent 细粒度权限审批卡片：审批请求数据由使用者提供并可经 adapter 转换，展示发起者、目标工具、风险等级、执行原因与影响预览，支持按次/限时/永久授权、受控状态、决策回调及加载 / 空 / 错误状态。",
  usage: `import { PermissionRequest, type PermissionDecision, type PermissionRequestData } from "@/components/ui/permission-request";

interface McpApprovalEvent {
  caller: string;
  toolName: string;
  target: string;
  severity: "safe" | "risky" | "destructive";
  reason: string;
}

const toRequestData = (evt: McpApprovalEvent): PermissionRequestData => ({
  agent: { name: evt.caller },
  action: evt.toolName,
  target: evt.target,
  risk: evt.severity,
  reason: evt.reason,
});

export function ApprovalCard({
  event,
  isLoading,
  error,
  refetch,
  onDecision,
}: {
  event?: McpApprovalEvent;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onDecision: (decision: PermissionDecision | null) => void;
}) {
  return (
    <PermissionRequest
      data={event}
      adapter={toRequestData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onDecisionChange={onDecision}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格、预览折叠与限时倒计时",
      description:
        "默认 Clean 紧凑风格，展示风险标签、文件/收件人预览折叠展开、三档授权时长切换及限时授权底栏消耗进度条。",
      file: "permission-request/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 切换审批卡片的加载骨架、空态与带重试按钮的错误态。",
      file: "permission-request/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入 MCP 权限事件结构",
      description:
        "将原始 MCP 审批事件通过 adapter 转换为 PermissionRequestData，并演示 labels 与 formatDate 覆盖。",
      file: "permission-request/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与破坏性操作防护",
      description:
        '使用 surface="classic" 与 risk="destructive"：自动屏蔽“始终允许”并显示说明文案，主确认按钮切换为警示红色。',
      file: "permission-request/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "PermissionRequestData | TSource",
      defaultValue: "—",
      description:
        "审批请求数据（agent、action、target、risk、reason、preview 等）；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => PermissionRequestData",
      defaultValue: "—",
      description: "将自有协议或接口数据转换为 PermissionRequestData 的适配函数。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "previewLimit",
      type: "number",
      defaultValue: "3",
      description: "预览列表默认展示条数阈值，超出可展开滚动。",
    },
    {
      name: "scopes",
      type: "readonly PermissionScope[]",
      defaultValue: '["once","timed","always"]',
      description: "可选授权时长范围；破坏性风险会自动屏蔽 always。",
    },
    {
      name: "scope",
      type: "PermissionScope",
      defaultValue: "—",
      description: "受控的当前授权时长。",
    },
    {
      name: "defaultScope",
      type: "PermissionScope",
      defaultValue: '"once"',
      description: "非受控模式的初始授权时长。",
    },
    { name: "duration", type: "number", defaultValue: "60", description: "限时授权分钟数。" },
    {
      name: "decision",
      type: "PermissionDecision | null",
      defaultValue: "—",
      description: "受控的审批决策状态。",
    },
    {
      name: "defaultDecision",
      type: "PermissionDecision | null",
      defaultValue: "null",
      description: "非受控模式的初始审批决策。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用审批按钮、授权时长切换与键盘快捷键。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "Date.now()",
      description: "外部同步时间戳；未提供时限时授权每秒自动刷新。",
    },
    {
      name: "formatDate",
      type: "(timestamp: number) => string",
      defaultValue: "本地时分格式",
      description: "覆盖决策时间与截止时间格式化。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 单卡紧凑风格或 Classic 外托盘风格。",
    },
    {
      name: "labels",
      type: "Partial<PermissionRequestLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内所有用户可见文案与数据状态文案。",
    },
    {
      name: "onScopeChange",
      type: "(scope: PermissionScope) => void",
      defaultValue: "—",
      description: "切换授权时长时触发。",
    },
    {
      name: "onDecisionChange",
      type: "(decision: PermissionDecision | null) => void",
      defaultValue: "—",
      description: "允许、拒绝或撤销/更改/重新请求时触发。",
    },
    {
      name: "onAllow",
      type: "(decision: PermissionDecision) => void",
      defaultValue: "—",
      description: "允许按钮回调；与 onDecisionChange 均未提供时不渲染允许按钮。",
    },
    {
      name: "onDeny",
      type: "(decision: PermissionDecision) => void",
      defaultValue: "—",
      description: "拒绝按钮回调；与 onDecisionChange 均未提供时不渲染拒绝按钮。",
    },
    {
      name: "onReset",
      type: "() => void",
      defaultValue: "—",
      description: "结果态撤销/更改/重新请求回调；与 onDecisionChange 均未提供时不渲染该按钮。",
    },
  ],
  accessibility: [
    '待审批态容器使用 role="dialog" 关联标题与原因说明；授权时长使用 role="radiogroup" 支持方向键切换。',
    '卡片内支持 Esc 快捷拒绝，决策折叠态使用 role="status" 播报结果；加载态标记 aria-busy，错误态以 role="alert" 播报。',
    "超长预览列表展开后赋予 tabIndex={0} 与焦点环以支持纯键盘滚动；动效遵循 prefers-reduced-motion。",
  ],
};
