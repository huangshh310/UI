"use client";

/**
 * 示例：Context 高水位预警与紧凑工具栏胶囊（sm / subtle / glass）。
 */
import { Context } from "@matt-ui/ui";
import { HIGH_WATERMARK_DATA, READONLY_GLASS_DATA } from "./data";

export default function ContextCompactDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Context size="sm" surface="subtle" data={HIGH_WATERMARK_DATA} />
      <Context size="sm" surface="glass" showCost={false} data={READONLY_GLASS_DATA} />
    </div>
  );
}
