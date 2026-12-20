import { ScheduledRunsBasic } from "@/demos/scheduled-runs/basic";
import { ScheduledRunsClassic } from "@/demos/scheduled-runs/classic";
import type { ComponentDoc } from "./registry.types";

export const SCHEDULED_RUNS_DOC: ComponentDoc = {
  slug: "scheduled-runs",
  name: "Scheduled Runs",
  category: "ai",
  registryName: "scheduled-runs",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "智能体配额排程看板，在按天与时段划分的容量网格中自动拆分并排布后台任务，支持自动/手动切换与时段迁移。",
  usage: `import { ScheduledRuns } from "@/components/ui/scheduled-runs";

export function Demo() {
  return (
    <ScheduledRuns
      tasks={[
        { id: "t1", title: "全量回归测试", usage: 65, agent: "质量验证" },
        { id: "t2", title: "文档摘要同步", usage: 40, agent: "文档助手" },
      ]}
      limit={100}
      defaultMode="auto"
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 自动配额拆分与时段迁移",
      description: "自动按单时段容量上限拆分高消耗任务，支持切换自动/手动模式并移动任务片段。",
      file: "scheduled-runs/basic.tsx",
      Demo: ScheduledRunsBasic,
    },
    {
      slug: "classic",
      name: "Classic · 手动排程外托盘",
      description: "采用外托盘容器与手动排布模式，便于按需逐项放置待运行任务。",
      file: "scheduled-runs/classic.tsx",
      Demo: ScheduledRunsClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "tasks",
      type: "readonly ScheduledTask[]",
      defaultValue: "必填",
      description: "待排程任务列表，含配额占比 usage 与可选固定时段 at。",
    },
    {
      name: "days / sessions",
      type: "(string | ScheduledDay)[] / string[]",
      defaultValue: "5 天 / 3 时段",
      description: "自定义排程日期列与每日时段分组。",
    },
    {
      name: "limit / minPiece",
      type: "number / number",
      defaultValue: "100 / 15",
      description: "单时段最大配额上限与任务拆分的最小片段占比。",
    },
    {
      name: "defaultMode",
      type: '"auto" | "manual"',
      defaultValue: '"auto"',
      description: "初始排程模式：自动排满或手动逐项放置。",
    },
    {
      name: "onScheduled / onPlace / onMove",
      type: "回调函数",
      defaultValue: "undefined",
      description: "自动排布、手动放置或移动片段后触发的状态通知。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 卡片或 Classic 外托盘样式。",
    },
  ],
  accessibility: [
    "模式切换采用原生 fieldset/radio 组合，时段单元格与任务片支持键盘焦点环与完整无障碍名称。",
    "窄屏排程网格提供可键盘聚焦的横向滚动容器，避免溢出裁切。",
  ],
};
