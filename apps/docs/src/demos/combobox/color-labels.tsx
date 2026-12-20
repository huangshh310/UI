"use client";

import { Combobox, type ComboboxOption } from "@matt-ui/ui";

const LABEL_OPTIONS: ComboboxOption[] = [
  { value: "bug", label: "缺陷修复", color: "var(--ui-destructive)", keywords: ["bug", "fix"] },
  { value: "perf", label: "性能优化", color: "var(--ui-conflict)", keywords: ["perf", "speed"] },
  { value: "a11y", label: "无障碍", color: "var(--ui-context-file)", keywords: ["a11y", "aria"] },
  { value: "docs", label: "文档补充", color: "var(--ui-trail)", keywords: ["docs"] },
  { value: "security", label: "安全加固", color: "var(--ui-commit-release)", keywords: ["sec"] },
  { value: "design", label: "设计走查", color: "var(--ui-kept)", keywords: ["ui", "ux"] },
];

const REGION_OPTIONS: ComboboxOption[] = [
  { value: "ap-sh", label: "华东 · 上海", hint: "ap-east-1", group: "亚太区域" },
  { value: "ap-sg", label: "新加坡", hint: "ap-southeast-1", group: "亚太区域" },
  { value: "ap-tyo", label: "东京", hint: "ap-northeast-1", group: "亚太区域" },
  { value: "eu-fra", label: "法兰克福", hint: "eu-central-1", group: "欧洲与北美" },
  { value: "us-iad", label: "美东 · 弗吉尼亚", hint: "us-east-1", group: "欧洲与北美" },
];

export default function ComboboxColorLabelsDemo() {
  return (
    <div className="grid w-full max-w-[44rem] grid-cols-1 gap-6 sm:grid-cols-2">
      <Combobox
        className="max-w-none"
        creatable
        createLabel={(q) => `新建标签 “${q}”`}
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
