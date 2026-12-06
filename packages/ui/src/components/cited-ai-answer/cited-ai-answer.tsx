"use client";

/**
 * CitedAiAnswer：带可溯源编号的 AI 回答，悬停句末编号或下方来源卡片时双向高亮对应句子与原文摘录。
 */
import { UxElement } from "../ux-element/index.js";
import { CITED_AI_ANSWER_SPEC } from "./cited-ai-answer.data.js";
import type { CitedAiAnswerProps } from "./cited-ai-answer.types.js";

export const CitedAiAnswer = (props: CitedAiAnswerProps) => (
  <UxElement spec={CITED_AI_ANSWER_SPEC} {...props} />
);
