"use client";

/**
 * 示例：多选可移除芯片搜索器（multiple），边输入过滤边勾选，支持点击芯片 × 或退格删除。
 */
import { Combobox } from "@matt-ui/ui";
import { useState } from "react";
import { SKILLS } from "./data";

export default function ComboboxMultiDemo() {
  const [selected, setSelected] = useState<string[]>(["react", "typescript"]);

  return (
    <div className="w-full max-w-md">
      <Combobox
        labels={{ empty: "没有匹配的技能标签" }}
        multiple
        label="擅长技能标签（多选搜索）"
        placeholder="输入关键词检索并添加标签…"
        showSearchIcon
        hint={`已选 ${selected.length} 项；支持点选芯片 × 或按 Backspace 移除`}
        options={SKILLS}
        value={selected}
        onValueChange={setSelected}
        className="max-w-none"
      />
    </div>
  );
}
