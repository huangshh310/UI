"use client";

import { Badge, Checkbox } from "@matt-ui/ui";
import { useState } from "react";

const MATERIALS = [
  { id: "glaze", title: "青瓷草木灰釉", desc: "微哑光温润釉面，含自然冰裂纹样张", tag: "热门" },
  {
    id: "frosted",
    title: "磨砂通透玻璃",
    desc: "高透光漫反射面板，适配深浅双主题画布",
    tag: "新材",
  },
  { id: "ashwood", title: "炭烧白蜡原木", desc: "克制木纹浮雕肌理，适合器物底座陈列", tag: "手作" },
] as const;

export default function CheckboxCardOptionsDemo() {
  const [selected, setSelected] = useState<string[]>(["glaze", "frosted"]);

  const toggle = (id: string, checked: boolean) =>
    setSelected((prev) => (checked ? [...prev, id] : prev.filter((item) => item !== id)));

  return (
    <div className="flex w-full max-w-md flex-col gap-2.5">
      {MATERIALS.map((item) => {
        const active = selected.includes(item.id);
        return (
          <div
            key={item.id}
            className={`rounded-xl border border-solid p-3.5 transition-colors duration-(--ui-duration-fast) ${
              active
                ? "border-signal/50 bg-signal/[0.06] dark:bg-signal/[0.14]"
                : "border-border bg-card hover:border-foreground/20"
            }`}
          >
            <Checkbox
              tone="signal"
              checked={active}
              onCheckedChange={(checked) => toggle(item.id, checked)}
              label={
                <span className="inline-flex items-center gap-2">
                  <span>{item.title}</span>
                  <Badge variant={active ? "signal" : "outline"} size="sm">
                    {item.tag}
                  </Badge>
                </span>
              }
              description={item.desc}
            />
          </div>
        );
      })}
    </div>
  );
}
