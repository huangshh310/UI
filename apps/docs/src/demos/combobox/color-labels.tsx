"use client";

import { Combobox } from "@matt-ui/ui";
import { LABEL_OPTIONS, REGION_OPTIONS } from "./data";

export default function ComboboxColorLabelsDemo() {
  return (
    <div className="grid w-full max-w-[44rem] grid-cols-1 gap-6 sm:grid-cols-2">
      <Combobox
        labels={{ create: (q) => `新建标签 “${q}”` }}
        className="max-w-none"
        creatable
        defaultValue={["bug", "a11y"]}
        label="色点标签（即时创建）"
        multiple
        onCreate={(text) => ({
          value: `tag-${text.toLowerCase().replace(/\s+/g, "-")}`,
          label: text,
          color: "var(--ui-signal)",
        })}
        options={LABEL_OPTIONS}
        placeholder="搜索或新建标签…"
        surface="clean"
      />
      <Combobox
        className="max-w-none"
        defaultValue="ap-sh"
        label="部署区域（单选分组）"
        options={REGION_OPTIONS}
        placeholder="选择部署节点…"
        surface="clean"
      />
    </div>
  );
}
