/** Fieldset 的类型定义。 */
import type { CSSProperties, ReactNode } from "react";

export interface FieldsetProps {
  /** 整组控制件的可访问名称 */
  legend: ReactNode;
  /** legend 下方的辅助说明 */
  description?: ReactNode;
  children: ReactNode;
  /** 禁用组内全部表单控制件 */
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}
