/** Fieldset 的类型定义。 */
import type { ReactNode } from "react";

export interface FieldsetProps {
  legend: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}
