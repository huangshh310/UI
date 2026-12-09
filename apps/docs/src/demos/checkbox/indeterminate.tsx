"use client";

import { Card, CardContent, Checkbox, Separator } from "@matt-ui/ui";
import { useState } from "react";

const CHECKLIST = [
  { id: "contrast", label: "浅色与深色对比度均高于 4.5:1" },
  { id: "keyboard", label: "方向键、Tab 与 Escape 焦点流完整" },
  { id: "motion", label: "支持 prefers-reduced-motion 降级" },
] as const;

export default function CheckboxIndeterminateDemo() {
  const [checkedIds, setCheckedIds] = useState<string[]>(["contrast", "keyboard"]);

  const allChecked = checkedIds.length === CHECKLIST.length;
  const indeterminate = checkedIds.length > 0 && !allChecked;

  const toggleAll = (checked: boolean) =>
    setCheckedIds(checked ? CHECKLIST.map((item) => item.id) : []);

  const toggleOne = (id: string, checked: boolean) =>
    setCheckedIds((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="flex flex-col gap-3 py-4">
        <Checkbox
          tone="signal"
          checked={allChecked}
          indeterminate={indeterminate}
          onCheckedChange={toggleAll}
          label={`发布前无障碍巡检（${checkedIds.length}/${CHECKLIST.length}）`}
        />
        <Separator />
        <div className="flex flex-col gap-2.5 pl-6">
          {CHECKLIST.map((item) => (
            <Checkbox
              key={item.id}
              tone="signal"
              checked={checkedIds.includes(item.id)}
              onCheckedChange={(checked) => toggleOne(item.id, checked)}
              label={item.label}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
