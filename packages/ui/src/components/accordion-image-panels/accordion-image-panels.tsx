"use client";

/**
 * AccordionImagePanels：悬停五条竖排图片面板中的任意一条即可横向展开详情，其余面板自动收窄。
 */
import { UxElement } from "../ux-element/index.js";
import { ACCORDION_IMAGE_PANELS_SPEC } from "./accordion-image-panels.data.js";
import type { AccordionImagePanelsProps } from "./accordion-image-panels.types.js";

export const AccordionImagePanels = (props: AccordionImagePanelsProps) => (
  <UxElement spec={ACCORDION_IMAGE_PANELS_SPEC} {...props} />
);
