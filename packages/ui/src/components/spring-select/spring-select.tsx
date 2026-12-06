"use client";

/**
 * SpringSelect：带轻微回弹过冲的 Select 视觉变体。
 *
 * 行为实现已经下沉到 canonical Select；这里只保留弹簧动效与历史上的 data-slot，
 * 避免两套选择器复制同一份键盘、焦点、分组和表单逻辑。
 */
import { Select } from "../select/index.js";
import { SpringSelectShell } from "./spring-select-dropdown.js";
import type { SpringSelectProps } from "./spring-select.types.js";
import { SPRING_SELECT_MOTION } from "./spring-select.variants.js";

export const SpringSelect = (props: SpringSelectProps) => (
  <SpringSelectShell>
    <Select {...props} motion={SPRING_SELECT_MOTION} />
  </SpringSelectShell>
);
