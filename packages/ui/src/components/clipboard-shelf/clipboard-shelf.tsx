"use client";

/**
 * ClipboardShelf：将常用片段收拢在上方架子上的剪贴板工具，按点击顺序拼接成完整句子并支持一键清空。
 */
import { UxElement } from "../ux-element/index.js";
import { CLIPBOARD_SHELF_SPEC } from "./clipboard-shelf.data.js";
import type { ClipboardShelfProps } from "./clipboard-shelf.types.js";

export const ClipboardShelf = (props: ClipboardShelfProps) => (
  <UxElement spec={CLIPBOARD_SHELF_SPEC} {...props} />
);
