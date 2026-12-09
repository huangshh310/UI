"use client";

import {
  applyFilterRules,
  Badge,
  Card,
  CardContent,
  Filters,
  type FilterFieldConfig,
  type FilterRule,
} from "@matt-ui/ui";
import { Coins, Layers, Sparkles, Tag } from "lucide-react";
import { useState } from "react";

interface StudioWork {
  id: string;
  title: string;
  craft: string;
  status: string;
  price: number;
}

const WORKS: StudioWork[] = [
  { id: "w1", title: "青灰茶则", craft: "ceramic", status: "exhibit", price: 320 },
  { id: "w2", title: "草木灰冰裂花器", craft: "ceramic", status: "exhibit", price: 880 },
  { id: "w3", title: "磨砂晨露闻香杯", craft: "glass", status: "archive", price: 260 },
  { id: "w4", title: "海岸灰雾银盐版画", craft: "photo", status: "exhibit", price: 640 },
  { id: "w5", title: "松烟哑光茶壶", craft: "ceramic", status: "archive", price: 720 },
];

const CRAFT_LABEL: Record<string, string> = {
  ceramic: "青釉陶艺",
  glass: "吹制玻璃",
  photo: "银盐摄影",
};

const FIELDS: FilterFieldConfig[] = [
  {
    key: "craft",
    label: "媒介工艺",
    type: "select",
    icon: <Layers className="size-3.5" />,
    options: [
      { value: "ceramic", label: "青釉陶艺" },
      { value: "glass", label: "吹制玻璃" },
      { value: "photo", label: "银盐摄影" },
    ],
  },
  {
    key: "status",
    label: "展陈状态",
    type: "select",
    icon: <Sparkles className="size-3.5" />,
    options: [
      { value: "exhibit", label: "展期中" },
      { value: "archive", label: "档案库" },
    ],
  },
  {
    key: "title",
    label: "作品名称",
    type: "text",
    icon: <Tag className="size-3.5" />,
    placeholder: "关键词…",
  },
  {
    key: "price",
    label: "标价",
    type: "number",
    icon: <Coins className="size-3.5" />,
    placeholder: "输入金额",
  },
];

const getWorkField = (work: StudioWork, key: string) =>
  key === "craft"
    ? work.craft
    : key === "status"
      ? work.status
      : key === "price"
        ? work.price
        : work.title;

export default function FiltersBasicDemo() {
  const [rules, setRules] = useState<FilterRule[]>([
    { id: "r1", field: "craft", operator: "is", value: "ceramic" },
  ]);
  const filtered = applyFilterRules(WORKS, rules, getWorkField);

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Filters fields={FIELDS} rules={rules} onRulesChange={setRules} />
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {filtered.map((work) => (
          <Card key={work.id} size="sm">
            <CardContent className="flex items-center justify-between gap-2 py-3">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{work.title}</span>
                <span className="text-xs text-muted-foreground">{CRAFT_LABEL[work.craft]}</span>
              </div>
              <Badge variant="outline" size="sm" className="font-mono tabular-nums">
                ¥{work.price}
              </Badge>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full m-0 py-4 text-center text-xs text-muted-foreground">
            当前筛选条件下暂无匹配作品
          </p>
        )}
      </div>
    </div>
  );
}
