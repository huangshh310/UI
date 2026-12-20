import { WorkflowRunTimelineBasic } from "@/demos/workflow-run-timeline/basic";
import { WorkflowRunTimelineClassic } from "@/demos/workflow-run-timeline/classic";
import type { ComponentDoc } from "./registry.types";

export const WORKFLOW_RUN_TIMELINE_DOC: ComponentDoc = {
  slug: "workflow-run-timeline",
  name: "Workflow Run Timeline",
  category: "ai",
  registryName: "workflow-run-timeline",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "多日时间轴自动化工作流运行轨道图，按阶段语义着色展示多次并发运行、当前时刻标线、人工审批等待态及未来计划任务。",
  usage: `import { WorkflowRunTimeline } from "@/components/ui/workflow-run-timeline";

export function Demo() {
  const from = Date.UTC(2026, 11, 16);
  return (
    <WorkflowRunTimeline
      from={from}
      to={from + 4 * 86_400_000}
      runs={[
        {
          id: "w1",
          label: "线索跟进 #418",
          phases: [{ id: "p1", kind: "agent", label: "生成草稿", start: from + 30_000_000, end: from + 90_000_000 }],
        },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多日轨道与时间窗平移",
      description: "点击单条轨道可聚焦高亮并触发回调，底部支持按天切换观察时间窗口。",
      file: "workflow-run-timeline/basic.tsx",
      Demo: WorkflowRunTimelineBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘标题与异常标注",
      description: "Classic 外托盘外观自动统计运行中与计划中数量，清晰标识失败运行。",
      file: "workflow-run-timeline/classic.tsx",
      Demo: WorkflowRunTimelineClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "runs / from / to",
      type: "WorkflowRun[] / number / number",
      defaultValue: "必填",
      description: "工作流运行轨道数组及时间窗口起止时间戳（毫秒）。",
    },
    {
      name: "now / labels",
      type: "number / Partial<Record<WorkflowPhaseKind, string>>",
      defaultValue: "窗口中点 / 内置中文",
      description: "当前时刻标线时间戳与阶段图例自定义文案。",
    },
    {
      name: "onShift / onOpen",
      type: "(dir: -1 | 1) => void / (id: string) => void",
      defaultValue: "undefined",
      description: "左右平移时间窗与点击运行轨道的回调。",
    },
    {
      name: "title / surface",
      type: "string / 'clean' | 'classic'",
      defaultValue: "undefined / 'clean'",
      description: "Classic 顶部标题与外观风格。",
    },
  ],
  accessibility: [
    "时间轴横向滚动区声明 tabIndex={0} 与焦点环，窄屏下可通过键盘方向键水平浏览。",
    "每条运行轨道采用原生 button 并暴露 aria-pressed 与含待处理提示的完整 aria-label。",
  ],
};
