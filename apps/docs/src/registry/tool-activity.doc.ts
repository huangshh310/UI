import { ToolActivityBasic } from "@/demos/tool-activity/basic";
import { ToolActivityClassic } from "@/demos/tool-activity/classic";
import type { ComponentDoc } from "./registry.types";

export const TOOL_ACTIVITY_DOC: ComponentDoc = {
  slug: "tool-activity",
  name: "Tool Activity",
  category: "ai",
  registryName: "tool-activity",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "按日堆叠的工具调用活跃度柱状统计卡片，支持按工具图例联动高亮单类调用趋势，并通过键盘方向键逐日检视明细。",
  usage: `import { ToolActivity } from "@/components/ui/tool-activity";

export function Demo() {
  return (
    <ToolActivity
      tools={[{ id: "search", name: "知识检索" }, { id: "code", name: "代码执行" }]}
      days={[
        { label: "周一", counts: { search: 34, code: 18 } },
        { label: "周二", counts: { search: 42, code: 26 } },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 堆叠日柱与工具图例筛选",
      description:
        "点击工具图例即可聚焦单一工具的 7 日变化曲线，点击或方向键切换日期柱查看细分计数。",
      file: "tool-activity/basic.tsx",
      Demo: ToolActivityBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘式调用概览",
      description: "Classic 外托盘外观，适合汇总工作区工具使用分布。",
      file: "tool-activity/classic.tsx",
      Demo: ToolActivityClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "tools / days",
      type: "ActivityTool[] / ActivityDay[]",
      defaultValue: "必填",
      description: "工具定义列表与每日各工具调用次数映射。",
    },
    {
      name: "unit / title",
      type: "string / string",
      defaultValue: '"次" / undefined',
      description: "计数单位与卡片标题。",
    },
    {
      name: "actionLabel / onAction / surface",
      type: "string / () => void / 'clean' | 'classic'",
      defaultValue: "undefined / 'clean'",
      description: "右上角动作按钮与外观风格。",
    },
  ],
  accessibility: [
    "按日柱体采用漫游焦点（roving tabIndex）与原生 button，支持键盘左右方向键逐日巡检。",
    "图例切换按钮提供 aria-pressed 状态与清晰焦点轮廓。",
  ],
};
