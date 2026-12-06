"use client";

/**
 * AiPromptBox：随输入自动向上增高的 AI 对话输入框，发送后流光绕边运行并支持滚轮切换模型。
 */
import { UxElement } from "../ux-element/index.js";
import { AI_PROMPT_BOX_SPEC } from "./ai-prompt-box.data.js";
import type { AiPromptBoxProps } from "./ai-prompt-box.types.js";

export const AiPromptBox = (props: AiPromptBoxProps) => (
  <UxElement spec={AI_PROMPT_BOX_SPEC} {...props} />
);
