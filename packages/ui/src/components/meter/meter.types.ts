/** Meter 的类型定义。 */
export interface MeterProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  tone?: "default" | "success" | "warning" | "destructive";
  className?: string;
}
