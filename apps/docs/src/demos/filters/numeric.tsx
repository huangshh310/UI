"use client";

import { Filters, type FilterFieldConfig, type FilterRule } from "@matt-ui/ui";
import { useState } from "react";

const FIELDS: FilterFieldConfig[] = [
  {
    key: "temp",
    label: "窑温 (°C)",
    type: "number",
    operators: ["gt", "lt", "is"],
    placeholder: "1280",
  },
  {
    key: "glaze",
    label: "釉色",
    type: "select",
    operators: ["is", "is_not"],
    options: [
      { value: "celadon", label: "天青釉" },
      { value: "cobalt", label: "霁蓝釉" },
      { value: "matte", label: "松烟哑黑" },
    ],
  },
];

export default function FiltersNumericDemo() {
  const [rules, setRules] = useState<FilterRule[]>([
    { id: "n1", field: "temp", operator: "gt", value: "1250" },
    { id: "n2", field: "glaze", operator: "is_not", value: "matte" },
  ]);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2.5">
      <Filters fields={FIELDS} rules={rules} onRulesChange={setRules} />
      <p className="m-0 font-mono text-xs text-muted-foreground">
        当前规则 JSON：
        {JSON.stringify(rules.map(({ field, operator, value }) => ({ field, operator, value })))}
      </p>
    </div>
  );
}
