"use client";

/**
 * CommandKButton：带快捷键帽的文档搜索按钮，按下快捷键或点击时键帽依次下沉回弹并向外扩散水波涟漪。
 */
import { UxElement } from "../ux-element/index.js";
import { COMMAND_K_BUTTON_SPEC } from "./command-k-button.data.js";
import type { CommandKButtonProps } from "./command-k-button.types.js";

export const CommandKButton = (props: CommandKButtonProps) => (
  <UxElement spec={COMMAND_K_BUTTON_SPEC} {...props} />
);
