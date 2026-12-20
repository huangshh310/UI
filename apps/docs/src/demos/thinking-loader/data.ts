/**
 * ThinkingLoader 示例文案。组件只内置通用阶段文案，业务阶段由使用者提供。
 */
export const ANSWER_PHASES = [
  "正在拆解查询意图…",
  "正在检索知识库片段…",
  "正在校验引用一致性…",
  "正在整理结构化回答…",
] as const;

export const AGENT_PHASES = ["规划工具调用…", "核对返回结果…", "生成最终结论…"] as const;
