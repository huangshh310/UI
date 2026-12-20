import type { ComponentDoc } from "./registry.types";

export const PROGRESS_TRACKER_DOC: ComponentDoc = {
  slug: "progress-tracker",
  name: "Progress Tracker",
  description:
    "上手清单：步骤数据由使用者提供并可经 adapter 转换，完成态支持受控（completed）与非受控；蓝色进度条随勾选推进，对勾以 SVG stroke-dashoffset 描边动画画出、完成行画出删除线；全部完成时进度条与勾选变绿并出现庆祝徽章，支持 autoPlay 自动播放与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "progress-tracker",
  createdAt: "2026-12-12",
  usage: `import { ProgressTracker, type ProgressTrackerItem } from "@/components/ui/progress-tracker";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface ChecklistResponse {
  tasks: { key: string; title: string; etaMinutes: number; finished: boolean }[];
}

const toSteps = (res: ChecklistResponse): ProgressTrackerItem[] =>
  res.tasks.map((task) => ({
    id: task.key,
    label: task.title,
    hint: \`\${task.etaMinutes} min\`,
    done: task.finished,
  }));

export function Onboarding({ response, isLoading, error, refetch, completed, saveCompleted }: {
  response?: ChecklistResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  completed: string[];
  saveCompleted: (ids: string[]) => void;
}) {
  return (
    <ProgressTracker
      title="快速上手"
      data={response}
      adapter={toSteps}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      completed={completed}
      onCompletedChange={saveCompleted}
      onComplete={() => track("onboarding_done")}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "五步上手清单（自动播放）",
      description:
        "受控完成态：前两项预置完成，autoPlay 每 1.4 秒经 onCompletedChange 完成一项，对勾逐个描边画出、进度条步进；全部完成后出现「全部完成」徽章并可重新播放，点击任意行可手动切换。",
      file: "progress-tracker/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动清单区域的加载骨架、空态与带重试的错误态；标题与说明在各状态下保持可见，进度条只在成功态出现。",
      file: "progress-tracker/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 ProgressTrackerItem[]，state 字段推导初始完成态；同时演示英文 labels 覆盖。",
      file: "progress-tracker/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly ProgressTrackerItem[] | TSource",
      defaultValue: "—",
      description:
        "步骤数组：id、label，可选 description、hint 与业务侧完成标记 done；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly ProgressTrackerItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为步骤列表；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "completed",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已完成步骤 id 列表。",
    },
    {
      name: "defaultCompleted",
      type: "readonly string[]",
      defaultValue: "按 data[].done 推导",
      description: "非受控的初始已完成步骤 id 列表。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "labels.title",
      description: "面板标题，非成功态保持可见。",
    },
    {
      name: "description",
      type: "string",
      defaultValue: "—",
      description: "标题下方说明。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "false",
      description: "是否按 intervalMs 自动完成未勾选步骤（仅成功态）。",
    },
    {
      name: "intervalMs",
      type: "number",
      defaultValue: "900",
      description: "自动推进间隔，最小 200ms。",
    },
    {
      name: "labels",
      type: "Partial<ProgressTrackerLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：默认标题、全部完成徽章、计数、进度条名称与读数及加载/空/错误状态文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onCompletedChange",
      type: "(completed: string[]) => void",
      defaultValue: "—",
      description: "已完成步骤变化时触发（勾选、取消勾选与自动推进）。",
    },
    {
      name: "onToggle",
      type: "(id: string, done: boolean) => void",
      defaultValue: "—",
      description: "点击步骤切换完成态时触发。",
    },
    {
      name: "onComplete",
      type: "() => void",
      defaultValue: "—",
      description: "全部步骤完成时触发一次；取消勾选后再次全部完成会再次触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "面板以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报并可重试。",
    "进度条使用 role=progressbar 与 aria-valuenow/valuemin/valuemax，并提供「n / m 已完成」的 valuetext。",
    "每个步骤是原生 button 并使用 aria-pressed 表达完成状态，点击可切换完成与未完成。",
    "勾选路径使用 pathLength 绘制，prefers-reduced-motion 下取消描边、删除线与进度条过渡。",
    "完成态不只依赖颜色：勾选图形、删除线与灰色文字同时存在；全部完成时出现文字徽章。",
  ],
};
