"use client";

/**
 * DragCardCarousel：支持惯性拖拽与自动吸附的横向卡片轮播，配合顶部箭头与底部进度条实时指示位置。
 */
import { UxElement } from "../ux-element/index.js";
import { DRAG_CARD_CAROUSEL_SPEC } from "./drag-card-carousel.data.js";
import type { DragCardCarouselProps } from "./drag-card-carousel.types.js";

export const DragCardCarousel = (props: DragCardCarouselProps) => (
  <UxElement spec={DRAG_CARD_CAROUSEL_SPEC} {...props} />
);
