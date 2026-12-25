import type { ComponentDoc } from "./registry.types";

export const AI_REASONING_DOC: ComponentDoc = {
  slug: "ai-reasoning",
  name: "AI Reasoning",
  description:
    "AI 深度思考与思维链（Chain-of-Thought）多形态推理组件。完整支持可折叠流式推演（collapsible）、工具调用时间线（tools）、单行步骤轮播（ticker）、实时计时推演（timer）、检索来源发现（sources）以及经典卡片、内嵌柔光与行内时间线。",
  category: "ai",
  registryName: "ai-reasoning",
  createdAt: "2026-11-22",
  usage: `import { AiReasoning, type AiReasoningStep } from "@/components/ui/ai-reasoning";

const steps: AiReasoningStep[] = [
  { id: "1", icon: "search", title: "检索安全规范", runningDetail: "jwt alg none", detail: "7 条结果", durationMs: 1600 },
  { id: "2", icon: "read", title: "读取 auth.ts", detail: "142 行", durationMs: 800 },
  { id: "3", icon: "terminal", title: "运行测试", detail: "2 项失败", durationMs: 2400, status: "failed" },
  { id: "4", icon: "edit", title: "编辑 auth.ts", detail: "+8 -2", durationMs: 1200 },
];

export function ToolReasoningDemo() {
  return <AiReasoning variant="tools" data={steps} collapseOnDone />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "五大流式变体切换预览",
      description:
        "交互式切换可折叠流式推演（collapsible）、工具调用时间线（tools）、单行步骤轮播（ticker）、实时计时（timer）与检索来源（sources），支持一键重播。",
      file: "ai-reasoning/basic.tsx",
    },
    {
      slug: "tools",
      name: "工具调用时间线（tools）",
      description:
        "按序展示工具图标、细竖线连接器、进行中扫光与实时毫秒计时、失败语义标红，以及结束后 360ms 自动折叠为汇总摘要。",
      file: "ai-reasoning/tools.tsx",
      directory: false,
    },
    {
      slug: "sources",
      name: "检索来源发现（sources）",
      description:
        "来源渐进弹出并以新月遮罩叠放前 4 枚徽标、超额自动聚合为滚动 +N 胶囊，完成后点击展开可访问的外链清单。",
      file: "ai-reasoning/sources.tsx",
      directory: false,
    },
    {
      slug: "stream",
      name: "无框可折叠流式推演（collapsible）",
      description:
        "逐条揭示思考片段、180px 封顶上推配 16px 边缘渐隐遮罩，结束后折叠为双色「已思考 N 秒」摘要并可展开滚阅。",
      file: "ai-reasoning/stream.tsx",
      directory: false,
    },
    {
      slug: "streaming",
      name: "内嵌柔光风格与推理阶段切换（ghost）",
      description: '对比 phase="thinking" 与 phase="completed" 在 ghost 内嵌形态下的状态反馈。',
      file: "ai-reasoning/streaming.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动时间线区域的加载骨架、空态与带重试的错误态；顶栏在各状态下保持可见。",
      file: "ai-reasoning/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入模型推理轨迹",
      description:
        "data 直接传入推理接口的原始轨迹，adapter 转换为 AiReasoningStep[]；同时演示 labels 覆盖标题与步骤计数。",
      file: "ai-reasoning/adapter.tsx",
      directory: false,
    },
    {
      slug: "inline",
      name: "无框行内思维链披露（inline）",
      description: "以极轻无框样式直接嵌于回复正文上方，默认收起或按需展开思考细节。",
      file: "ai-reasoning/inline.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiReasoningStep[] | TSource",
      defaultValue: "—",
      description: "思维链、工具调用或来源步骤列表；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiReasoningStep[]",
      defaultValue: "—",
      description: "把自有推理轨迹转换为步骤列表；提供时 data 可以是任意结构。",
    },
    {
      name: "variant",
      type: '"card" | "ghost" | "inline" | "collapsible" | "stream" | "tools" | "ticker" | "timer" | "sources"',
      defaultValue: '"card"',
      description:
        "外壳与交互形态：支持五种无框流式变体（collapsible / tools / ticker / timer / sources）以及经典 card / ghost / inline。",
    },
    {
      name: "phase",
      type: '"thinking" | "completed"',
      defaultValue: '"completed"',
      description: "手动指定推理阶段；提供 stepMs / delays / durationMs 时由内部流式进度驱动。",
    },
    {
      name: "stepMs / delays",
      type: "number / readonly number[]",
      defaultValue: "—",
      description: "自播放逐条揭示的固定间隔或每步延迟数组（毫秒）；未传时立即渲染全部步骤。",
    },
    {
      name: "collapseOnDone",
      type: "boolean",
      defaultValue: "collapsible/tools 自播时为 true",
      description: "推理完成后等待 360ms 自动折叠正文并切换为双色完成摘要。",
    },
    {
      name: "maxHeight",
      type: "number",
      defaultValue: "180",
      description: "collapsible 形态正文视口最大高度（像素），超出后启用自动上推与 16px 边缘渐隐。",
    },
    {
      name: "onDone",
      type: "(seconds: number) => void",
      defaultValue: "—",
      description: "流式推演或工具执行完成时回调实测耗时（秒，至少 1 秒）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "按 phase / variant 取 labels",
      description: "覆盖顶栏标题。",
    },
    {
      name: "duration",
      type: "string",
      defaultValue: "—",
      description: "顶栏总耗时读数（如 2.6s）；流式模式下未传时使用实测秒数。",
    },
    {
      name: "tokens",
      type: "string",
      defaultValue: "—",
      description: "经典 card / ghost / inline 形态下的思考 Token 计数读数。",
    },
    {
      name: "expanded / defaultExpanded",
      type: "boolean",
      defaultValue: "按变体与自播模式推导",
      description: "受控或非受控展开状态。",
    },
    {
      name: "onExpandedChange",
      type: "(expanded: boolean) => void",
      defaultValue: "—",
      description: "顶栏展开或折叠时触发。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有步骤为 success，无步骤为 empty。",
    },
    {
      name: "labels",
      type: "Partial<AiReasoningLabels>",
      defaultValue: "DEFAULT_AI_REASONING_LABELS",
      description: "覆盖全部内置文案与无障碍标签。",
    },
    {
      name: "className / style",
      type: "string / CSSProperties",
      defaultValue: "—",
      description: "附加到根容器的自定义类名与内联样式。",
    },
  ],
  accessibility: [
    "顶栏触发按钮采用原生 <button> 并以可见文案直接作为无障碍名称，同步声明 aria-expanded 与 aria-controls。",
    '推理或加载进行态在根节点声明 aria-busy="true"；错误态由 DataState 通过 role="alert" 播报并支持重试。',
    "collapsible 变体超限展开后的纯滚动容器声明 tabIndex={0}、区域无障碍名称与焦点环，支持键盘上下滚阅。",
    "sources 变体对外链执行 http/https 协议白名单校验，拦截 javascript: 等危险协议。",
    "字形扫光、垂直轮播与展开折叠动画完整响应 prefers-reduced-motion。",
  ],
};
