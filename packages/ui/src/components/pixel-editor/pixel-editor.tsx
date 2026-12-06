"use client";

/**
 * PixelEditor：基于 8×8 网格的像素图标绘制工作台，点击或连续拖拽方格即可填色与擦除，轻松绘制极简图标。
 */
import { UxElement } from "../ux-element/index.js";
import { PIXEL_EDITOR_SPEC } from "./pixel-editor.data.js";
import type { PixelEditorProps } from "./pixel-editor.types.js";

export const PixelEditor = (props: PixelEditorProps) => (
  <UxElement spec={PIXEL_EDITOR_SPEC} {...props} />
);
