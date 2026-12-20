import type { AiAgentActivityData, AiAgentActivityItemData } from "@matt-ui/motion";

export const BASIC_ACTIVITIES: AiAgentActivityItemData[] = [
  {
    id: "scan-tokens",
    type: "searching",
    title: "读取 Design Token 体系",
    description: "校验浅色与深色表面对比度是否达到 WCAG AA 标准",
    status: "success",
    duration: "0.4s",
    details: {
      input: { theme: "neutral", minRatio: 4.5 },
      output: "全部 38 组语义色值验证通过（最低 4.60:1）",
    },
    metadata: { tokens: 38, pass: true },
  },
  {
    id: "compile-ui",
    type: "code_execution",
    title: "生成 ThinkingOrb 与 AiResponse",
    description: "输出单文件组件 Registry 产物与类型声明",
    status: "running",
    duration: "1.2s",
    details: {
      language: "tsx",
      codeSnippet: `export const ThinkingOrb = ({ state = "working" }) => <output data-state={state} />;`,
    },
  },
  {
    id: "verify-build",
    type: "tool_execution",
    title: "运行类型检查与视觉回归",
    description: "待源码写入后自动触发验证",
    status: "pending",
  },
];

export const COMPLETED_ACTIVITIES: AiAgentActivityItemData[] = [
  {
    id: "fetch",
    type: "searching",
    title: "拉取目标页面布局结构",
    status: "success",
    duration: "0.6s",
    details: { output: "已提取三栏浮动胶囊页头与无边框画廊网格参数。" },
  },
  {
    id: "audit",
    type: "thinking",
    title: "核对可访问性与键盘导航",
    status: "success",
    duration: "0.3s",
    metadata: { axeViolations: 0, focusRing: "visible" },
  },
  {
    id: "publish",
    type: "tool_execution",
    title: "生成 Registry 清单与文档页",
    status: "success",
    duration: "1.1s",
    details: { output: "96 个组件条目构建成功。" },
  },
];

export const INLINE_ACTIVITIES: AiAgentActivityItemData[] = [
  {
    id: "r1",
    type: "reading",
    title: "读取 packages/tokens/src/themes/neutral.css",
    status: "success",
    duration: "42ms",
  },
  {
    id: "r2",
    type: "database_query",
    title: "检索对比度历史回归快照",
    status: "success",
    duration: "110ms",
    details: { output: "近 7 次构建无对比度回归记录。" },
  },
  {
    id: "r3",
    type: "failed",
    title: "推送预览环境（缺少凭证）",
    description: "已跳过部署步骤，保留本地构建产物",
    status: "error",
    duration: "18ms",
  },
];

export interface TraceApiResponse {
  spans: {
    spanId: string;
    category: "searching" | "api_request" | "code_execution";
    name: string;
    note?: string;
    outcome: "success" | "running" | "pending";
    elapsedMs: number;
    result?: string;
  }[];
}

export const TRACE_API_RESPONSE: TraceApiResponse = {
  spans: [
    {
      spanId: "sp-1",
      category: "searching",
      name: "Query semantic vector index",
      note: "Top 12 chunks matched",
      outcome: "success",
      elapsedMs: 180,
      result: "Matched 12 passages across 3 design specs.",
    },
    {
      spanId: "sp-2",
      category: "api_request",
      name: "Call release verification webhook",
      outcome: "success",
      elapsedMs: 420,
      result: "HTTP 200 OK · build #418 verified.",
    },
  ],
};

export function toActivityData(response: TraceApiResponse): AiAgentActivityData {
  return response.spans.map((span) => ({
    id: span.spanId,
    type: span.category,
    title: span.name,
    description: span.note,
    status: span.outcome,
    duration: span.elapsedMs,
    details: span.result ? { output: span.result } : undefined,
  }));
}
