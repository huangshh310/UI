import type { ComponentDoc } from "./registry.types";

export const PROGRESS_DOC: ComponentDoc = {
  slug: "progress",
  name: "Progress",
  description:
    "圆润线性无障碍进度条，支持三种轨道尺寸、六种语义色调、可经 formatValue 覆盖的等宽百分比读数、不确定流光态与 labels 文案覆盖。",
  category: "display",
  registryName: "progress",
  usage: `import { Progress } from "@/components/ui/progress";

export function UploadProgress({ loaded, total }: { loaded: number; total: number | null }) {
  return (
    <Progress
      value={total === null ? null : loaded}
      max={total ?? undefined}
      label="Uploading"
      showValue
      formatValue={(percent) => \`\${percent} %\`}
      labels={{ progress: "Upload progress" }}
      tone="signal"
      size="md"
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "确定进度与不确定态",
      description: "等宽数字百分比读数与丝滑宽度过渡，传 null 自动切换为不确定加载态。",
      file: "progress/basic.tsx",
    },
    {
      slug: "interactive",
      name: "步进可控与不确定加载态",
      description: "演示动态增减百分比读数，以及 value={null} 时的流光不确定加载轨道。",
      file: "progress/interactive.tsx",
      directory: false,
    },
    {
      slug: "tones",
      name: "全尺寸、语义色调与流光态",
      description:
        "展示 sm / md / lg 轨道高度，default / signal / success / warning / destructive 色调及 indeterminate 流光态。",
      file: "progress/tones.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: "number | null",
      defaultValue: "null",
      description: "当前进度，传 null 表示不确定态。",
    },
    {
      name: "max",
      type: "number",
      defaultValue: "100",
      description: "最大值；非正数回退为 100。",
    },
    {
      name: "indeterminate",
      type: "boolean",
      defaultValue: "false",
      description: "启用不确定流光加载态。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"sm"',
      description: "进度轨道高度。",
    },
    {
      name: "tone",
      type: '"default" | "primary" | "signal" | "success" | "warning" | "destructive"',
      defaultValue: '"signal"',
      description: "进度条语义色调。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "顶部左侧标签文案，同时作为可访问名称。",
    },
    {
      name: "showValue",
      type: "boolean",
      defaultValue: "false",
      description: "展示百分比读数。",
    },
    {
      name: "formatValue",
      type: "(percent: number) => string",
      defaultValue: "`${percent}%`",
      description: "覆盖百分比读数格式，入参为 0~100 的整数。",
    },
    {
      name: "labels",
      type: "Partial<ProgressLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖内部文案：progress 为缺省 label 时的默认可访问名称（默认「进度」）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "合并到根节点的类名。",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "透传到根节点的内联样式。",
    },
  ],
  accessibility: [
    '提供标准 role="progressbar"、aria-valuenow 与关联标签，读屏器可准确朗读进度。',
    "缺省 label 时以 labels.progress 作为可访问名称；不确定态不输出 aria-valuenow。",
    "宽度过渡与流光动画在 prefers-reduced-motion 下停用。",
  ],
};
