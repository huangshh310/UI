"use client";

/**
 * LongPressPeek：长按会话行下沉并虚化背景，原位弹出消息预览卡片与快捷菜单，滑选松手即可执行置顶等操作。
 */
import { UxElement } from "../ux-element/index.js";
import { LONG_PRESS_PEEK_SPEC } from "./long-press-peek.data.js";
import type { LongPressPeekProps } from "./long-press-peek.types.js";

export const LongPressPeek = (props: LongPressPeekProps) => (
  <UxElement spec={LONG_PRESS_PEEK_SPEC} {...props} />
);
