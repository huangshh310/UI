/**
 * Fieldset 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const FIELDSET_DOC: ComponentDoc = {
  slug: "fieldset",
  name: "Fieldset",
  description: "用一个共享 legend 组织相关控制件，并统一下发禁用状态。",
  category: "forms",
  registryName: "fieldset",
  usage: `import { Fieldset } from "@/components/ui/fieldset";
import { Input } from "@/components/ui/input";

export function Demo({ saving }: { saving: boolean }) {
  return (
    <Fieldset legend="通知偏好" description="这些设置只影响当前工作区。" disabled={saving}>
      <Input aria-label="通知邮箱" />
    </Fieldset>
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "fieldset-basic",
      name: "基本用法",
      description: "把两个相关输入组织为命名组。",
      file: "fieldset/basic.tsx",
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
      name: "description",
      type: "ReactNode",
      defaultValue: "—",
      description: "legend 下方的辅助说明。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "组内的表单控制件。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用组内全部表单控制件，适合提交中锁定整组输入。",
    },
  ],
  accessibility: ["使用原生 fieldset/legend 语义，屏幕阅读器能把组名与内部控制件关联。"],
};
