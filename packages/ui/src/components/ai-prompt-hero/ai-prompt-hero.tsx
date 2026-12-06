"use client";

/**
 * AiPromptHero：带光圈描边与自动轮播示例的首屏 AI 提示词输入框，点击建议词即可填入并生成。
 */
import { UxElement } from "../ux-element/index.js";
import { AI_PROMPT_HERO_SPEC } from "./ai-prompt-hero.data.js";
import type { AiPromptHeroProps } from "./ai-prompt-hero.types.js";

export const AiPromptHero = (props: AiPromptHeroProps) => (
  <UxElement spec={AI_PROMPT_HERO_SPEC} {...props} />
);
