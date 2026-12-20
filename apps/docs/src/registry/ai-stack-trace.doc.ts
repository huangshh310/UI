import type { ComponentDoc } from "./registry.types";

export const AI_STACK_TRACE_DOC: ComponentDoc = {
  slug: "ai-stack-trace",
  name: "AI Stack Trace",
  description:
    "智能体错误堆栈与源码上下文面板。数据由使用者提供并可经 adapter 转换，支持命令退出码条、高亮出错代码行、框架帧折叠归组、Caused by 根因链、加载 / 空 / 错误状态与可选请求修复回调。",
  category: "ai",
  registryName: "ai-stack-trace",
  createdAt: "2026-11-24",
  usage: `import { AiStackTrace, type AiStackTraceData } from "@/components/ui/ai-stack-trace";

interface CrashPayload {
  cmd: string;
  exit: number;
  name: string;
  message: string;
  stack: { id: string; fn?: string; loc: string }[];
}

const toStackTrace = (raw: CrashPayload): AiStackTraceData => ({
  command: { command: raw.cmd, exitCode: raw.exit },
  errorName: raw.name,
  errorMessage: raw.message,
  frames: raw.stack.map((f) => ({ id: f.id, fn: f.fn, location: f.loc })),
});

export function CrashPanel({ report, isLoading, error, refetch }: {
  report?: CrashPayload;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AiStackTrace
      title="错误堆栈"
      data={report}
      adapter={toStackTrace}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAskFix={({ name, message }) => triggerAutoFix(name, message)}
      onCopy={(rawTrace) => logCopyEvent(rawTrace)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "命令退出码、出错源码高亮与根因链",
      description:
        "还原智能体调用接口失败后的堆栈排查视图，支持展开折叠框架帧、复制代码或堆栈以及点击“请求修复”将错误交给业务侧处理。",
      file: "ai-stack-trace/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 切换加载骨架、空态与带重试按钮的错误态；标题栏在非成功态保持可见。",
      file: "ai-stack-trace/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有监控错误结构",
      description:
        "直接传入后端监控上报结构，经 adapter 映射为 AiStackTraceData，并演示 labels 文案覆盖。",
      file: "ai-stack-trace/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiStackTraceData | TSource",
      defaultValue: "—",
      description: "错误堆栈数据（命令、错误名与消息、帧列表、可选根因）；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiStackTraceData",
      defaultValue: "—",
      description: "将自有异常/日志结构转换为 AiStackTraceData。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "可选面板标题，在非成功态保持可见。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的堆栈卡片展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "true",
      description: "非受控的初始展开状态。",
    },
    {
      name: "frameworkFramesOpen",
      type: "boolean",
      defaultValue: "—",
      description: "受控的框架帧分组展开状态。",
    },
    {
      name: "defaultFrameworkFramesOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的框架帧分组初始展开状态。",
    },
    {
      name: "variant",
      type: '"card" | "seamless"',
      defaultValue: '"card"',
      description: "卡片外框或无缝嵌入容器样式。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "String",
      description: "覆盖行号、退出码与框架帧数量的格式化。",
    },
    {
      name: "labels",
      type: "Partial<AiStackTraceLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖命令前缀、退出码、徽章、按钮及数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "展开或折叠堆栈卡片时触发。",
    },
    {
      name: "onFrameworkFramesOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "展开或折叠框架帧分组时触发。",
    },
    {
      name: "onAskFix",
      type: "(payload: AiStackTraceFixPayload) => void",
      defaultValue: "—",
      description: "点击“请求修复”时触发；未提供时不渲染该按钮。",
    },
    {
      name: "onCopy",
      type: "(rawTrace: string) => void",
      defaultValue: "—",
      description: "点击“复制错误堆栈”时触发并回传纯文本堆栈。",
    },
    {
      name: "onCopySnippet",
      type: "(payload: AiStackTraceSnippetCopyPayload) => void",
      defaultValue: "—",
      description: "点击复制源码片段时触发。",
    },
  ],
  accessibility: [
    "命令栏折叠按钮、框架帧展开按钮均暴露 aria-expanded，复制按钮提供明确可访问名称。",
    "加载态标记 aria-busy，错误态通过 role=alert 播报并支持重试。",
  ],
};
