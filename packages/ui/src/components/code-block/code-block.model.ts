/**
 * CodeBlock 的默认文案。
 */
import type { CodeBlockLabels } from "./code-block.types.js";

export const DEFAULT_CODE_BLOCK_LABELS: CodeBlockLabels = {
  copy: "复制",
  copied: "已复制",
  copyCode: "复制代码",
  copiedCode: "已复制代码",
  collapse: "收起代码",
  expand: (totalLines) => `展开全部 ${totalLines} 行`,
  viewport: (filename) => (filename ? `${filename} 代码内容` : "代码内容"),
};
