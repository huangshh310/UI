"use client";

/**
 * RichText：富文本选区格式化工具栏可对所选文字或整段应用加粗、斜体与对齐方式，各按钮实时同步当前样式态。
 */
import { UxElement } from "../ux-element/index.js";
import { RICH_TEXT_SPEC } from "./rich-text.data.js";
import type { RichTextProps } from "./rich-text.types.js";

export const RichText = (props: RichTextProps) => <UxElement spec={RICH_TEXT_SPEC} {...props} />;
