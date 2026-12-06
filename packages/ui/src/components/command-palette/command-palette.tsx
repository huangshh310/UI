"use client";

/**
 * CommandPalette：从搜索胶囊向下展开的全局命令面板，输入实时高亮过滤结果并支持键盘上下选择与执行。
 */
import { UxElement } from "../ux-element/index.js";
import { COMMAND_PALETTE_SPEC } from "./command-palette.data.js";
import type { CommandPaletteProps } from "./command-palette.types.js";

export const CommandPalette = (props: CommandPaletteProps) => (
  <UxElement spec={COMMAND_PALETTE_SPEC} {...props} />
);
