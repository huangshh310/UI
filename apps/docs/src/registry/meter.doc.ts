/**
 * Meter 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { MeterBasic } from "@/demos/meter/basic";
import type { ComponentDoc } from "./registry.types";

export const METER_DOC: ComponentDoc = {
  slug: "meter",
  name: "Meter",
  description: "表示已知范围内静态测量值的仪表，例如存储、电量或配额用量。",
  category: "display",
  registryName: "meter",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge"],
  usage: `import { Meter } from "@/components/ui/meter";

export function Demo() {
  return <Meter label="存储用量" value={64} showValue />;
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "meter-basic",
      name: "基本用法",
      description: "展示存储与席位两种范围测量。",
      file: "meter/basic.tsx",
      Demo: MeterBasic,
    },
  ],
  api: [
    {
      name: "value / min / max",
      type: "number",
      defaultValue: "— / 0 / 100",
      description: "当前值与测量范围。",
    },
    {
      name: "tone",
      type: '"default" | "success" | "warning" | "destructive"',
      defaultValue: '"default"',
      description: "测量语义色调。",
    },
  ],
  accessibility: [
    "使用 meter 角色暴露当前值与范围；不要用它表示任务完成进度，任务进度使用 Progress。",
  ],
};
