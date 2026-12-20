"use client";

/**
 * 示例：LiquidToggle，用旁边的文字作为它的可访问名称。
 */
import { LiquidToggle } from "@matt-ui/motion";
import { useId } from "react";

const LiquidToggleBasic = () => {
  const labelId = useId();
  return (
    <div className="flex items-center gap-3 text-sm">
      <LiquidToggle defaultChecked aria-labelledby={labelId} />
      <span id={labelId}>推送通知</span>
    </div>
  );
};

export default LiquidToggleBasic;
