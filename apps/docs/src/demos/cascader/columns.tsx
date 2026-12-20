"use client";

/**
 * 示例：Cascader 的 columns 模式（Miller columns）。层级路径并排成列。
 */
import { Cascader, type CascaderNode } from "@matt-ui/ui";
import { useState } from "react";

const REGIONS: CascaderNode[] = [
  {
    value: "cn",
    label: "中国",
    children: [
      {
        value: "cn-zj",
        label: "浙江",
        children: [
          { value: "cn-zj-hz", label: "杭州" },
          { value: "cn-zj-nb", label: "宁波" },
        ],
      },
      {
        value: "cn-js",
        label: "江苏",
        children: [
          { value: "cn-js-nj", label: "南京" },
          { value: "cn-js-sz", label: "苏州" },
        ],
      },
    ],
  },
  {
    value: "jp",
    label: "日本",
    children: [
      {
        value: "jp-kanto",
        label: "关东",
        children: [{ value: "jp-kanto-tokyo", label: "东京" }],
      },
    ],
  },
];

const CascaderColumns = () => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <div className="flex w-full flex-col gap-2.5">
      <Cascader
        label="地区"
        items={REGIONS}
        mode="columns"
        value={value}
        onValueChange={(next) => setValue(next)}
      />
      <p
        data-testid="cascader-columns-value"
        className="m-0 font-mono text-xs text-muted-foreground"
      >
        已选值：{value ?? "未选择"}
      </p>
    </div>
  );
};

export default CascaderColumns;
