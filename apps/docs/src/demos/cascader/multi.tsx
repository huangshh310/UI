"use client";

/**
 * 示例：Cascader 的多选与 cascade 级联勾选。芯片回显、上限拒绝与半选态。
 */
import { Cascader, type CascaderNode } from "@matt-ui/ui";
import { useState } from "react";

const ATTRIBUTES: CascaderNode[] = [
  { value: "record-id", label: "记录 ID" },
  {
    value: "person",
    label: "人员",
    children: [
      { value: "person.name", label: "姓名" },
      { value: "person.email", label: "邮箱" },
      {
        value: "person.company",
        label: "公司",
        children: [
          { value: "person.company.name", label: "公司名称" },
          { value: "person.company.size", label: "公司规模" },
        ],
      },
    ],
  },
  { value: "created-at", label: "创建时间" },
];

const CascaderMulti = () => {
  const [value, setValue] = useState<string[]>(["person.name"]);

  return (
    <div className="flex w-full max-w-80 flex-col gap-2.5">
      <Cascader
        label="属性（级联多选）"
        items={ATTRIBUTES}
        multiple
        cascade
        value={value}
        onValueChange={(next) => setValue(next)}
      />
      <p data-testid="cascader-multi-value" className="m-0 font-mono text-xs text-muted-foreground">
        已选 {value.length} 项
      </p>
    </div>
  );
};

export default CascaderMulti;
