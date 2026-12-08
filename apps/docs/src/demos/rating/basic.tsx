"use client";
/**
 * Rating 基本用法：分数填充展示与数值标签。
 */
import { Rating } from "@matt-ui/ui";

export default function RatingBasicDemo() {
  return (
    <div className="flex flex-col items-center gap-3">
      <Rating value={4} readOnly showValue />
      <Rating value={3.5} readOnly showValue />
      <Rating value={2.7} readOnly showValue />
    </div>
  );
}
