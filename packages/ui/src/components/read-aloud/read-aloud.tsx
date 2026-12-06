"use client";

/**
 * ReadAloud：逐词同步高亮朗读播放器，播放时文字按语速从左向右填色并伴随下划线推进，点击任意单词可跳转。
 */
import { UxElement } from "../ux-element/index.js";
import { READ_ALOUD_SPEC } from "./read-aloud.data.js";
import type { ReadAloudProps } from "./read-aloud.types.js";

export const ReadAloud = (props: ReadAloudProps) => <UxElement spec={READ_ALOUD_SPEC} {...props} />;
