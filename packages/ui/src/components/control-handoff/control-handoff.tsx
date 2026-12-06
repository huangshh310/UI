"use client";

/**
 * ControlHandoff：用于多人协作场景的编辑控制权移交面板，点击协作者光标即可瞬间交接权限并同步编辑动作。
 */
import { UxElement } from "../ux-element/index.js";
import { CONTROL_HANDOFF_SPEC } from "./control-handoff.data.js";
import type { ControlHandoffProps } from "./control-handoff.types.js";

export const ControlHandoff = (props: ControlHandoffProps) => (
  <UxElement spec={CONTROL_HANDOFF_SPEC} {...props} />
);
