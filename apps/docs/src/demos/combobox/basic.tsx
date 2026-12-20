"use client";

/**
 * 示例：Combobox 主展示。极简搜索过滤、关键词高亮与一键清除。
 */
import { Combobox } from "@matt-ui/ui";
import { useState } from "react";
import { FRAMEWORKS } from "./data";

const ComboboxBasic = () => {
  const [framework, setFramework] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-72 flex-col gap-2.5">
      <Combobox
        labels={{ empty: "没有匹配的框架" }}
        label="技术栈"
        placeholder="输入关键字筛选…"
        showSearchIcon
        options={FRAMEWORKS}
        value={framework}
        onValueChange={setFramework}
        className="max-w-none"
      />
      <p data-testid="combobox-value" className="m-0 font-mono text-xs text-muted-foreground">
        已选值：{framework ?? "未选择"}
      </p>
    </div>
  );
};

export default ComboboxBasic;
