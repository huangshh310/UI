/**
 * Fieldset 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { FieldsetBasic } from "@/demos/fieldset/basic";
import type { ComponentDoc } from "./registry.types";

export const FIELDSET_DOC: ComponentDoc = {
  slug: "fieldset",
  name: "Fieldset",
  description: "用一个共享 legend 组织相关控制件，并统一下发禁用状态。",
  category: "forms",
  registryName: "fieldset",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Fieldset } from "@/components/ui/fieldset";

export function Demo() {
  return <Fieldset legend="通知偏好">控制件</Fieldset>;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "fieldset-basic",
      name: "基本用法",
      description: "把两个相关输入组织为命名组。",
      file: "fieldset/basic.tsx",
      Demo: FieldsetBasic,
    },
  ],
  api: [
    {
      name: "legend",
      type: "ReactNode",
      defaultValue: "—",
      description: "整组控制件的可访问名称。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用组内表单控制件。",
    },
  ],
  accessibility: ["使用原生 fieldset/legend 语义，屏幕阅读器能把组名与内部控制件关联。"],
};
