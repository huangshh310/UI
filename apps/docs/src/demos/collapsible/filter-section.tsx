"use client";

import { Badge, Card, Checkbox, Collapsible, Separator } from "@matt-ui/ui";
import { useState } from "react";

const CRAFTS = ["草木灰釉", "影青刻花", "绞胎陶土"] as const;
const SIZES = ["掌心杯（< 150ml）", "日常茶壶（300ml）", "陈列花器（> 24cm）"] as const;

const toggleItem = (list: string[], value: string, checked: boolean) =>
  checked ? [...list, value] : list.filter((v) => v !== value);

interface FilterGroupProps {
  title: string;
  options: readonly string[];
  selected: string[];
  defaultOpen?: boolean;
  onToggle: (value: string, checked: boolean) => void;
}

const FilterGroup = ({ title, options, selected, defaultOpen, onToggle }: FilterGroupProps) => (
  <Collapsible
    defaultOpen={defaultOpen}
    triggerClassName="px-4 py-3"
    trigger={
      <span className="flex items-center justify-between pr-2">
        <span className="text-sm font-medium">{title}</span>
        <Badge variant="secondary" size="sm">
          {selected.length}
        </Badge>
      </span>
    }
  >
    <div className="flex flex-col gap-2 px-1 pt-1">
      {options.map((item) => (
        <Checkbox
          key={item}
          size="sm"
          tone="signal"
          checked={selected.includes(item)}
          onCheckedChange={(checked) => onToggle(item, checked)}
          label={item}
        />
      ))}
    </div>
  </Collapsible>
);

export default function CollapsibleFilterSectionDemo() {
  const [crafts, setCrafts] = useState<string[]>(["草木灰釉"]);
  const [sizes, setSizes] = useState<string[]>(["日常茶壶（300ml）"]);

  return (
    <Card className="w-full max-w-xs overflow-hidden">
      <FilterGroup
        title="釉面工艺"
        options={CRAFTS}
        selected={crafts}
        defaultOpen
        onToggle={(item, checked) => setCrafts((prev) => toggleItem(prev, item, checked))}
      />
      <Separator />
      <FilterGroup
        title="器物规格"
        options={SIZES}
        selected={sizes}
        onToggle={(item, checked) => setSizes((prev) => toggleItem(prev, item, checked))}
      />
    </Card>
  );
}
