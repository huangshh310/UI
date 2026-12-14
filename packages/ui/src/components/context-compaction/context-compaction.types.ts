import type { ComponentProps, ReactNode } from "react";

export type ContextEntryKind =
  "system" | "tools" | "user" | "assistant" | "tool" | "file" | "summary";

export interface ContextEntryApp {
  name: string;
  /** 24 × 24 坐标系的单色路径。提供 icon 时优先使用 icon。 */
  path?: string;
  icon?: ReactNode;
  color?: string;
  tile?: string;
}

export interface ContextEntry {
  id: string;
  kind: ContextEntryKind;
  label: string;
  tokens: number;
  /** 摘要替换的原始记录。没有明细时也可单独提供压缩前用量和条数。 */
  replaces?: readonly ContextEntry[];
  before?: number;
  count?: number;
  apps?: readonly ContextEntryApp[];
  total?: number;
}

export interface ContextCompactionProps extends Omit<ComponentProps<"div">, "children"> {
  entries: readonly ContextEntry[];
  /** 上下文窗口容量，单位为 token。 */
  limit: number;
  /** 自动压缩阈值占容量的比例，默认 0.8。 */
  threshold?: number;
  compacting?: readonly string[];
  model?: string;
  /** 请求手动压缩。由调用方选择记录并在完成后将其替换为摘要。 */
  onCompact?: () => void;
  compactDisabled?: boolean;
  rows?: number;
}
