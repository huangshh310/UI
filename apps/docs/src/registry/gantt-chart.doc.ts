/**
 * GanttChart 的文档数据。
 */
import GanttChartBasicDemo from "@/demos/gantt-chart/basic";
import GanttChartCompactDemo from "@/demos/gantt-chart/compact";
import GanttChartInteractiveProgressDemo from "@/demos/gantt-chart/interactive-progress";
import GanttChartMilestonesDemo from "@/demos/gantt-chart/milestones";
import type { ComponentDoc } from "./registry.types";

export const GANTT_CHART_DOC: ComponentDoc = {
  slug: "gantt-chart",
  name: "GanttChart",
  description:
    "分组式项目甘特图：支持按日 / 按周 / 按月刻度切换、可折叠任务泳道、进度填充条、菱形里程碑、今日基准线与底部详情快览。",
  category: "display",
  registryName: "gantt-chart",
  dependencies: ["class-variance-authority", "lucide-react"],
  usage: `import { GanttChart } from "@/components/ui/gantt-chart";

export function Demo() {
  return (
    <GanttChart
      today={new Date(2026, 4, 14)}
      tasks={[
        {
          id: "t1",
          title: "天青釉还原窑试烧",
          start: new Date(2026, 4, 8),
          end: new Date(2026, 4, 18),
          progress: 65,
          tone: "signal",
        },
      ]}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "分组泳道与今日基准线",
      description: "支持按阶段折叠泳道、切换按日 / 按周 / 按月刻度，点击任务条展开底部详情条。",
      file: "gantt-chart/basic.tsx",
      Demo: GanttChartBasicDemo,
    },
    {
      slug: "milestones",
      name: "按日精细刻度与关键里程碑",
      description: '通过 milestone: true 渲染菱形节点，配合 defaultScale="day" 追踪密集排期。',
      file: "gantt-chart/milestones.tsx",
      Demo: GanttChartMilestonesDemo,
      directory: false,
    },
    {
      slug: "interactive-progress",
      name: "受控选中与实时进度更新",
      description: "结合 selectedTaskId 与外部状态实时推进或回退任务进度条填充层。",
      file: "gantt-chart/interactive-progress.tsx",
      Demo: GanttChartInteractiveProgressDemo,
      directory: false,
    },
    {
      slug: "compact",
      name: "按月跨度紧凑视图",
      description: '使用 size="compact" 与 defaultScale="month" 在有限高度中纵览跨月排期。',
      file: "gantt-chart/compact.tsx",
      Demo: GanttChartCompactDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "tasks",
      type: "GanttTask[]",
      defaultValue: "必填",
      description:
        "任务数组，支持 start/end、groupId、progress(0-100)、tone、milestone、assignee 与 note",
    },
    {
      name: "groups",
      type: "GanttGroup[]",
      defaultValue: "undefined",
      description: "可选分组泳道配置，启用后每组支持折叠/展开",
    },
    {
      name: "scale / defaultScale / onScaleChange",
      type: '"day" | "week" | "month"',
      defaultValue: '"week"',
      description: "受控或非受控时间刻度及切换回调",
    },
    {
      name: "today / selectedTaskId / onTaskClick",
      type: "Date / string | null / (task) => void",
      defaultValue: "undefined",
      description: "今日基准线日期、受控选中任务与任务点击回调",
    },
    {
      name: "size / showInspector / heading",
      type: '"default" | "compact" / boolean / string',
      defaultValue: '"default" / true / "项目排期甘特图"',
      description: "行高密度、是否展示底部任务详情条与顶栏标题",
    },
  ],
  accessibility: [
    "时间轴横向滚动区为可键盘聚焦的独立 <section tabIndex={0}>，配备 useId() 唯一可访问名称。",
    "每条任务条与里程碑节点均为原生按钮，播报任务名、日期区间与完成进度。",
  ],
};
