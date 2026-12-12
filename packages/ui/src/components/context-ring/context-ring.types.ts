/**
 * ContextRing 的类型定义。
 */
import type { ReactNode } from "react";

export interface ContextRingProps {
  /**
   * 已用量（token 数）。null 表示尚无数据：渲染空环而非猜测值——
   * 猜出来的数字不如没有。
   */
  value: number | null;
  /** 上下文窗口总量（token 数），默认 200000 */
  max?: number;
  /**
   * 配速刻度（0–1）：按时间均匀消耗，此刻「应该」的用量比例。
   * 环上画一枚刻度标记，一眼看出消耗超前还是落后。
   */
  paceAt?: number;
  /** 压缩操作：存在时浮层中出现「立即压缩」按钮 */
  onCompact?: () => void;
  /** 浮层中追加的自定义明细（如缓存详情、自动压缩目标、费用） */
  details?: ReactNode;
  /** SVG 尺寸（px），默认 16 */
  size?: number;
  /** 覆盖触发器的可访问名称 */
  label?: string;
  className?: string;
}
