/**
 * Meter 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const METER_DOC: ComponentDoc = {
  slug: "meter",
  name: "Meter",
  description: "表示已知范围内静态测量值的仪表，例如存储、电量或配额用量。",
  category: "charts",
  registryName: "meter",
  usage: `import { Meter } from "@/components/ui/meter";

export function Demo() {
  return (
    <Meter
      label="席位使用"
      value={7}
      max={10}
      tone="warning"
      showValue
      formatValue={(value, percent) => \`\${value} / 10 席 · \${percent}%\`}
    />
  );
}`,
  createdAt: "2026-12-05",
  specimens: [
    {
      slug: "meter-basic",
      name: "基本用法",
      description: "展示存储与席位两种范围测量。",
      file: "meter/basic.tsx",
    },
  ],
  api: [
    { name: "value", type: "number", defaultValue: "必填", description: "当前测量值。" },
    { name: "min", type: "number", defaultValue: "0", description: "范围下限。" },
    { name: "max", type: "number", defaultValue: "100", description: "范围上限。" },
    {
      name: "label",
      type: "ReactNode",
      defaultValue: "—",
      description: "可见标签，同时作为 meter 的可访问名称。",
    },
    {
      name: "showValue",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示格式化后的读数。",
    },
    {
      name: "format",
      type: "Intl.NumberFormatOptions",
      defaultValue: "—",
      description: "读数的 Intl.NumberFormat 格式选项。",
    },
    {
      name: "locale",
      type: "Intl.LocalesArgument",
      defaultValue: "运行环境地区",
      description: "数字格式化使用的地区。",
    },
    {
      name: "formatValue",
      type: "(value: number, percent: number) => string",
      defaultValue: "—",
      description: "完全覆盖可见读数文本，percent 为按范围换算的百分比。",
    },
    {
      name: "tone",
      type: '"default" | "success" | "warning" | "destructive"',
      defaultValue: '"default"',
      description: "测量语义色调。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点追加类名。" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式。" },
  ],
  accessibility: [
    "使用 meter 角色暴露当前值与范围；不要用它表示任务完成进度，任务进度使用 Progress。",
    "label 作为可访问名称；色调只是辅助，读数文本可经 formatValue 补充语义。",
    "宽度过渡遵循 prefers-reduced-motion。",
  ],
};
