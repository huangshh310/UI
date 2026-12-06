"use client";

/**
 * PhraseAlignment：双语短语翻译对齐工具，先点选左侧源语言短语再点击右侧对应译文，即可赋予相同序号完成配对。
 */
import { UxElement } from "../ux-element/index.js";
import { PHRASE_ALIGNMENT_SPEC } from "./phrase-alignment.data.js";
import type { PhraseAlignmentProps } from "./phrase-alignment.types.js";

export const PhraseAlignment = (props: PhraseAlignmentProps) => (
  <UxElement spec={PHRASE_ALIGNMENT_SPEC} {...props} />
);
