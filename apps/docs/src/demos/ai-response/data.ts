/**
 * AiResponse 示例数据。正式组件不内置任何回复样例，这里的数据只服务于展示站示例。
 */
import type { AiResponseData } from "@matt-ui/motion";

export const BASIC_RESPONSE: AiResponseData = {
  content: `## 推荐的微交互参数

为了让 C 端交互既有弹性又不拖沓，建议采用轻量阻尼弹簧：

\`\`\`ts
export const TACTILE_SPRING = { stiffness: 420, damping: 32 };
\`\`\`

- **入场过渡**：控制在 \`180ms\` 以内，避免遮挡操作意图
- **链接校验**：内置 [安全协议白名单](/docs) 自动过滤危险协议`,
  tools: [
    {
      id: "t1",
      name: "inspect_tokens",
      status: "complete",
      duration: "0.2s",
      detail: "38 tokens",
    },
    {
      id: "t2",
      name: "check_contrast",
      status: "complete",
      duration: "0.3s",
      detail: "WCAG AA",
    },
  ],
  sources: [
    {
      id: "s1",
      title: "设计系统 Token 规范",
      url: "https://matt-ui.dev/docs",
      snippet: "浅色与深色双主题语义阶梯与焦点环约束",
    },
    {
      id: "s2",
      title: "Motion 弹簧物理指南",
      url: "https://motion.dev/docs",
      snippet: "基于阻尼与刚度参数的自然物理过渡",
    },
  ],
};

export const STREAMING_FULL_TEXT = `### 流式输出演示

**AiResponse** 在输出尚未闭合代码块或列表时也能稳定渲染，不依赖 \`innerHTML\`：

\`\`\`tsx
<AiResponse data={{ content: chunk }} streaming />
\`\`\`

1. 零脚本注入风险，链接严格校验协议
2. 生成完成后自动浮现复制、重生成与反馈栏`;

export const GHOST_RESPONSE: AiResponseData = {
  content: `已为你的工作区完成依赖边界扫描，结论如下：

- **零额外运行时**：所有样式通过语义 Token 与 Tailwind 工具类直接生成
- **安全可复制**：代码块内置一键复制并保留等宽对齐`,
  sources: [
    {
      id: "g1",
      title: "ADR-001 交互底座选型",
      url: "https://matt-ui.dev/adr/001",
      snippet: "无样式交互底座与原生语义元素边界说明",
    },
    {
      id: "g2",
      title: "WCAG AA 对比度验证报告",
      url: "https://matt-ui.dev/contrast",
      snippet: "全量语义色对背景 >= 4.5:1",
    },
  ],
};

export interface ChatCompletionPayload {
  model_id: string;
  latency_ms: number;
  body_md: string;
  tool_runs: { call_id: string; fn: string; ok: boolean; elapsed: string }[];
  refs: { key: string; label: string; link: string; quote?: string }[];
}

export const CHAT_API_PAYLOAD: ChatCompletionPayload = {
  model_id: "Claude Sonnet",
  latency_ms: 940,
  body_md: `### Release checklist

1. Verify \`registry:check\` has zero diffs
2. Confirm both themes pass **WCAG AA** contrast`,
  tool_runs: [{ call_id: "r1", fn: "verify_registry", ok: true, elapsed: "0.4s" }],
  refs: [
    {
      key: "doc-1",
      label: "Component Contract Spec",
      link: "https://matt-ui.dev/specs/contract",
      quote: "Components do not bind to business payloads or fetching libraries.",
    },
  ],
};

export const toAiResponseData = (payload: ChatCompletionPayload): AiResponseData => ({
  content: payload.body_md,
  tools: payload.tool_runs.map((run) => ({
    id: run.call_id,
    name: run.fn,
    status: run.ok ? "complete" : "error",
    duration: run.elapsed,
  })),
  sources: payload.refs.map((ref) => ({
    id: ref.key,
    title: ref.label,
    url: ref.link,
    snippet: ref.quote,
  })),
});
