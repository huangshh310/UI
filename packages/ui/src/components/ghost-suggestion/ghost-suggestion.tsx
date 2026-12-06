"use client";

/**
 * GhostSuggestion：写作停顿时光标后方浮现灰色 AI 续写幽灵文本，按 Tab 键墨水填充采纳或 Esc 取消。
 */
import { UxElement } from "../ux-element/index.js";
import { GHOST_SUGGESTION_SPEC } from "./ghost-suggestion.data.js";
import type { GhostSuggestionProps } from "./ghost-suggestion.types.js";

export const GhostSuggestion = (props: GhostSuggestionProps) => (
  <UxElement spec={GHOST_SUGGESTION_SPEC} {...props} />
);
