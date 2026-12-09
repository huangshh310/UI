"use client";

import { Badge, Filters, type FilterFieldConfig, type FilterRule } from "@matt-ui/ui";
import { useState } from "react";

const FIELDS: FilterFieldConfig[] = [
  {
    key: "kiln",
    label: "窑炉",
    type: "select",
    options: [
      { value: "k1", label: "一号气窑" },
      { value: "k3", label: "三号电窑" },
    ],
  },
  { key: "note", label: "备注", type: "text", placeholder: "包含文字" },
];

export default function FiltersCompactDemo() {
  const [rules, setRules] = useState<FilterRule[]>([
    { id: "c1", field: "kiln", operator: "is", value: "k3" },
  ]);

  return (
    <div className="flex w-full max-w-lg flex-wrap items-center justify-between gap-2 rounded-2xl border border-solid border-border bg-card px-3.5 py-2.5">
      <Filters size="sm" fields={FIELDS} rules={rules} onRulesChange={setRules} />
      <Badge variant="secondary" size="sm" className="font-mono tabular-nums">
        {rules.length} 条生效
      </Badge>
    </div>
  );
}
