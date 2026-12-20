"use client";
/**
 * 示例：从空流程开始——自定义触发器与「+」菜单模板。
 */
import { FlowBuilder } from "@matt-ui/ui";
import { LEAD_TEMPLATES, LEAD_TRIGGERS } from "./data";

export default function FlowBuilderEmpty() {
  return (
    <div className="mx-auto w-full max-w-[620px]">
      <FlowBuilder
        name="线索跟进"
        defaultSteps={[]}
        triggers={LEAD_TRIGGERS}
        templates={LEAD_TEMPLATES}
        height={320}
      />
    </div>
  );
}
