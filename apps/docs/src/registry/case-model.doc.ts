import type { ComponentDoc } from "./registry.types";
export const CASE_MODEL_DOC: ComponentDoc = {
  slug: "case-model",
  name: "CaseModel",
  category: "ai",
  registryName: "case-model",
  createdAt: "2026-12-13",
  description:
    "按阶段查看案件材料、任务与里程碑。案件数据由使用者提供并可经 adapter 转换；打开任务查看尚缺的条件，经 onPlan / onApprove 回调计划可选工作或批准人工任务，当前案件与暂停状态支持受控。",
  usage: `import { CaseModel, type CaseModelItem } from "@/components/ui/case-model";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface FlowResponse {
  no: string;
  phases: { code: string; title: string }[];
  steps: { code: string; phase: string; title: string; owner: string; human: boolean; after: string[] }[];
}

const toCases = (res: FlowResponse): CaseModelItem[] => [
  {
    id: res.no,
    name: res.no,
    stages: res.phases.map((p) => ({ id: p.code, label: p.title })),
    tasks: res.steps.map((s) => ({
      id: s.code,
      stage: s.phase,
      label: s.title,
      by: s.owner,
      kind: s.human ? "person" : "tool",
      entry: s.after,
    })),
  },
];

export function RefundFlow({ response, isLoading, error, refetch, approve }: {
  response?: FlowResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  approve: (taskId: string) => Promise<void>;
}) {
  return (
    <CaseModel
      data={response}
      adapter={toCases}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      loop={false}
      onApprove={(taskId) => void approve(taskId)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "保险理赔",
      description:
        "切换案件查看不同材料与处理路径。第一份案件中，提前计划现场查勘会为赔付增加一道条件。",
      file: "case-model/basic.tsx",
    },
    {
      slug: "manual",
      name: "人工审批",
      description:
        "打开「确认退款」并批准：onApprove 回调记录审批，支付服务完成后停止；重新开始触发 onRestart。",
      file: "case-model/manual.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态。",
      file: "case-model/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入工单系统流程",
      description:
        "data 直接传入后端流程定义，adapter 转换为 CaseModelItem[]；同时演示 labels 英文化。",
      file: "case-model/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "CaseModelItem[] | TSource",
      defaultValue: "—",
      description:
        "案件数组。每个案件包含唯一 id、name、stages、tasks，可选 detail、color、items、milestones、planned；为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CaseModelItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 CaseModelItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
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
      name: "case",
      type: "string",
      defaultValue: "—",
      description: "受控的当前案件 id。",
    },
    {
      name: "defaultCase",
      type: "string",
      defaultValue: "首项 id",
      description: "非受控的初始案件 id。",
    },
    {
      name: "paused",
      type: "boolean",
      defaultValue: "—",
      description: "受控的暂停状态；打开详情时也会暂停回放。",
    },
    {
      name: "defaultPaused",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始暂停状态。",
    },
    {
      name: "autoApprove",
      type: "boolean",
      defaultValue: "false",
      description: "演示模式：人工任务开始后按 takes 自动视为已批准，不触发 onApprove。",
    },
    {
      name: "loop",
      type: "boolean",
      defaultValue: "true",
      description: "结案后自动从头回放。",
    },
    {
      name: "labels",
      type: "Partial<CaseModelLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖页签、材料、回放控制、状态 status(s)、播报 announce(event, label)、详情面板、时长 formatDuration(ms) 与 loading / empty / error / retry 文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onCaseChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换案件时返回案件 id。",
    },
    {
      name: "onPausedChange",
      type: "(paused: boolean) => void",
      defaultValue: "—",
      description: "点击暂停或继续时返回新的暂停状态。",
    },
    {
      name: "onApprove",
      type: "(taskId: string) => void",
      defaultValue: "—",
      description: "批准待审批的人工任务；未提供时详情面板不显示「批准」按钮。",
    },
    {
      name: "onPlan",
      type: "(taskId: string) => void",
      defaultValue: "—",
      description: "计划可选任务；未提供时详情面板不显示「计划任务」按钮。",
    },
    {
      name: "onRestart",
      type: "(caseId: string) => void",
      defaultValue: "—",
      description: "点击重新开始后返回当前案件 id。",
    },
  ],
  accessibility: [
    "左右方向键、Home 和 End 切换案件。Enter 或空格打开详情，Esc 关闭并恢复焦点。",
    "详情打开时暂停进度，任务和里程碑变化通过实时区域播报（文案可经 labels.announce 覆盖）。窄屏可横向滚动。",
    "暂停按钮带 aria-pressed；加载态标记 aria-busy，错误态以 role=alert 播报。",
  ],
};
