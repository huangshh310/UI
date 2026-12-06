"use client";

/**
 * TypewriterRotatingWords：仅对句末关键词执行逐字退格与重打的打字机特效，随词语切换下划线颜色且光标动静分明。
 */
import { UxElement } from "../ux-element/index.js";
import { TYPEWRITER_ROTATING_WORDS_SPEC } from "./typewriter-rotating-words.data.js";
import type { TypewriterRotatingWordsProps } from "./typewriter-rotating-words.types.js";

export const TypewriterRotatingWords = (props: TypewriterRotatingWordsProps) => (
  <UxElement spec={TYPEWRITER_ROTATING_WORDS_SPEC} {...props} />
);
