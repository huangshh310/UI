"use client";

/**
 * LettersScatter：物理碰撞散射重组标题，点击使字母四散弹壁后再归位，也支持单独抓起某个字母甩出后回弹。
 */
import { UxElement } from "../ux-element/index.js";
import { LETTERS_SCATTER_SPEC } from "./letters-scatter.data.js";
import type { LettersScatterProps } from "./letters-scatter.types.js";

export const LettersScatter = (props: LettersScatterProps) => (
  <UxElement spec={LETTERS_SCATTER_SPEC} {...props} />
);
