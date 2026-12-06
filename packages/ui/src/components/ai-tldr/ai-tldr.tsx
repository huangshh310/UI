"use client";

/**
 * AiTldr：点击总结后光束扫描正文并高亮关键句，随后折叠长文展开三行摘要并支持一键还原。
 */
import { UxElement } from "../ux-element/index.js";
import { AI_TLDR_SPEC } from "./ai-tldr.data.js";
import type { AiTldrProps } from "./ai-tldr.types.js";

export const AiTldr = (props: AiTldrProps) => <UxElement spec={AI_TLDR_SPEC} {...props} />;
