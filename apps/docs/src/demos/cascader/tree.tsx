"use client";

/**
 * 示例：Cascader 的 tree 模式。分支原地展开，APG 树键盘导航。
 */
import { Cascader, type CascaderNode } from "@matt-ui/ui";
import { useState } from "react";

const FILES: CascaderNode[] = [
  {
    value: "src",
    label: "src",
    children: [
      {
        value: "src/components",
        label: "components",
        children: [
          { value: "src/components/button.tsx", label: "button.tsx" },
          { value: "src/components/input.tsx", label: "input.tsx" },
        ],
      },
      { value: "src/index.ts", label: "index.ts" },
    ],
  },
  { value: "package.json", label: "package.json" },
  { value: "README.md", label: "README.md" },
];

const CascaderTree = () => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-72 flex-col gap-2.5">
      <Cascader
        label="仓库文件"
        items={FILES}
        mode="tree"
        value={value}
        onValueChange={(next) => setValue(next)}
      />
      <p data-testid="cascader-tree-value" className="m-0 font-mono text-xs text-muted-foreground">
        已选值：{value ?? "未选择"}
      </p>
    </div>
  );
};

export default CascaderTree;
