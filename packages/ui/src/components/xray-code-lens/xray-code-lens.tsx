"use client";

/**
 * XrayCodeLens：悬停定价卡片时跟随指针的圆形 X 光透视镜，镜内实时透出对应元素的源码且点击可全卡切换透视。
 */
import { UxElement } from "../ux-element/index.js";
import { XRAY_CODE_LENS_SPEC } from "./xray-code-lens.data.js";
import type { XrayCodeLensProps } from "./xray-code-lens.types.js";

export const XrayCodeLens = (props: XrayCodeLensProps) => (
  <UxElement spec={XRAY_CODE_LENS_SPEC} {...props} />
);
