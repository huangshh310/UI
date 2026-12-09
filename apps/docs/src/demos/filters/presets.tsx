"use client";

import { Button, Filters, type FilterFieldConfig, type FilterRule } from "@matt-ui/ui";
import { useState } from "react";

const FIELDS: FilterFieldConfig[] = [
  {
    key: "craft",
    label: "工艺",
    type: "select",
    options: [
      { value: "ceramic", label: "青釉陶艺" },
      { value: "photo", label: "银盐摄影" },
    ],
  },
  {
    key: "status",
    label: "状态",
    type: "select",
    options: [
      { value: "exhibit", label: "展期中" },
      { value: "archive", label: "档案库" },
    ],
  },
  { key: "price", label: "标价", type: "number", placeholder: "输入金额" },
];

const VIEWS: { id: string; label: string; rules: FilterRule[] }[] = [
  { id: "all", label: "全部视图", rules: [] },
  {
    id: "featured",
    label: "在展青釉",
    rules: [
      { id: "v1", field: "craft", operator: "is", value: "ceramic" },
      { id: "v2", field: "status", operator: "is", value: "exhibit" },
    ],
  },
  {
    id: "collectible",
    label: "典藏级（> ¥500）",
    rules: [{ id: "v3", field: "price", operator: "gt", value: "500" }],
  },
];

export default function FiltersPresetsDemo() {
  const [rules, setRules] = useState<FilterRule[]>(VIEWS[1]?.rules ?? []);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {VIEWS.map((view) => (
          <Button key={view.id} size="sm" variant="outline" onClick={() => setRules(view.rules)}>
            {view.label}
          </Button>
        ))}
      </div>
      <Filters fields={FIELDS} rules={rules} onRulesChange={setRules} />
    </div>
  );
}
