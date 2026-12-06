"use client";

/**
 * Shadow：结合贴合接触阴影与宽幅环境阴影的层级示例，拖动滑块可按比例抬升卡片高度。
 */
import { UxElement } from "../ux-element/index.js";
import { SHADOW_SPEC } from "./shadow.data.js";
import type { ShadowProps } from "./shadow.types.js";

export const Shadow = (props: ShadowProps) => <UxElement spec={SHADOW_SPEC} {...props} />;
