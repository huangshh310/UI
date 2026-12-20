/**
 * CodeBlock 的公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export type CodeBlockVariant = "default" | "elevated" | "minimal";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CodeBlockLabels {
  /** 复制按钮可见文字 */
  copy: string;
  /** 复制成功后的可见文字 */
  copied: string;
  /** 复制按钮的无障碍名称 */
  copyCode: string;
  /** 复制成功后复制按钮的无障碍名称 */
  copiedCode: string;
  /** 展开后折叠按钮文字 */
  collapse: string;
  /** 折叠时展开按钮文字 */
  expand: (totalLines: number) => string;
  /** 可滚动代码区域的无障碍名称 */
  viewport: (filename?: string) => string;
}

export interface CodeBlockProps extends Omit<ComponentProps<"div">, "children" | "onCopy"> {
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
  /** 受控的长代码展开状态 */
  expanded?: boolean;
  /** 非受控的初始展开状态，默认 false */
  defaultExpanded?: boolean;
  /** 展开状态变化时触发 */
  onExpandedChange?: (expanded: boolean) => void;
  /** 代码写入剪贴板后触发，参数为复制的完整代码 */
  onCopy?: (code: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<CodeBlockLabels>;
  /** 页头右侧扩展操作槽 */
  headerActions?: ReactNode;
}
