"use client";

/**
 * 示例：TextareaAutosize 随内容增长，并受 maxRows 限制。
 */
import { TextareaAutosize } from "@matt-ui/ui";

const TextareaAutosizeBasic = () => (
  <TextareaAutosize
    minRows={2}
    maxRows={6}
    placeholder="输入多行内容，高度会自动增长……"
    aria-label="自适应高度文本框"
    className="w-full max-w-md"
  />
);

export default TextareaAutosizeBasic;
