/**
 * CodeBlock 的公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export type CodeBlockVariant = "default" | "elevated" | "minimal";

export interface CodeBlockProps extends Omit<ComponentProps<"div">, "children"> {
  /** 源代码文本 */
  code: string;
  /** 语言标签（如 tsx / bash / css / json） */
  language?: string;
  /** 文件名或命令栏标题 */
  filename?: string;
  /** 视觉表面层级 */
  variant?: CodeBlockVariant;
  /** 是否显示行号，默认 true */
  showLineNumbers?: boolean;
  /** 是否显示右上角复制按钮，默认 true */
  copyable?: boolean;
  /** 高亮行号（1-based） */
  highlightLines?: number[];
  /** 新增 Diff 行号（1-based） */
  addedLines?: number[];
  /** 删除 Diff 行号（1-based） */
  removedLines?: number[];
  /** 超过指定行数时自动折叠并展示展开按钮 */
  maxVisibleLines?: number;
  /** 页头右侧扩展操作槽 */
  headerActions?: ReactNode;
}
