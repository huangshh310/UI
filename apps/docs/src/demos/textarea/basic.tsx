"use client";

/**
 * 示例：Textarea 的默认行数、占位文本与可调尺寸。
 */
import { Textarea } from "@matt-ui/ui";

const TextareaBasic = () => (
  <Textarea
    rows={4}
    placeholder="写一段简短的项目说明……"
    aria-label="项目说明"
    className="w-full max-w-md"
  />
);

export default TextareaBasic;
