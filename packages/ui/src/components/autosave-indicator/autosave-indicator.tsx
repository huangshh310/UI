"use client";

/**
 * AutosaveIndicator：实时追踪输入与网络状态的云端自动保存指示器，支持离线本地暂存与重连同步提示。
 */
import { UxElement } from "../ux-element/index.js";
import { AUTOSAVE_INDICATOR_SPEC } from "./autosave-indicator.data.js";
import type { AutosaveIndicatorProps } from "./autosave-indicator.types.js";

export const AutosaveIndicator = (props: AutosaveIndicatorProps) => (
  <UxElement spec={AUTOSAVE_INDICATOR_SPEC} {...props} />
);
