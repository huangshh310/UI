"use client";

/**
 * HandAnnotations：为句子关键词绘制带双遍笔触的手绘下划线、圆圈、方框与删除线，切换样式会逆向擦除重绘。
 */
import { UxElement } from "../ux-element/index.js";
import { HAND_ANNOTATIONS_SPEC } from "./hand-annotations.data.js";
import type { HandAnnotationsProps } from "./hand-annotations.types.js";

export const HandAnnotations = (props: HandAnnotationsProps) => (
  <UxElement spec={HAND_ANNOTATIONS_SPEC} {...props} />
);
