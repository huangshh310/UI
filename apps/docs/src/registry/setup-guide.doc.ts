import type { ComponentDoc } from "./registry.types";

export const SETUP_GUIDE_DOC: ComponentDoc = {
  slug: "setup-guide",
  name: "Setup Guide",
  description:
    "分组渐进式初始化清单。任务分组由使用者提供并可经 adapter 从自有接口转换，按阶段折叠与顺序推进任务；完成状态、展开分组与整体折叠均支持受控与非受控，组间自动展开衔接，并支持加载 / 空 / 错误状态。",
  category: "navigation",
  registryName: "setup-guide",
  usage: `import { SetupGuide, type SetupGroup } from "@/components/ui/setup-guide";

// 引导服务返回的原始结构，字段命名由你的后端决定
interface ChecklistResponse {
  stages: { key: string; name: string; steps: { key: string; text: string }[] }[];
  completed: string[];
}

const toGroups = (res: ChecklistResponse): SetupGroup[] =>
  res.stages.map((stage) => ({
    id: stage.key,
    title: stage.name,
    tasks: stage.steps.map((step) => ({ id: step.key, label: step.text })),
  }));

export function Onboarding({ response, isLoading, error, refetch, saveProgress, dismiss }: {
  response?: ChecklistResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  saveProgress: (done: string[]) => void;
  dismiss: () => void;
}) {
  return (
    <SetupGuide
      title="工作区初始化向导"
      data={response}
      adapter={toGroups}
      done={response?.completed}
      onDoneChange={saveProgress}
      onClose={dismiss}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 分组进度与顺序解锁",
      description:
        'surface="clean" 风格：自动展开首个未完成分组，受控 done：勾选只回调 onDoneChange，由使用者保存进度；当前分组完成后平滑衔接下一阶段。',
      file: "setup-guide/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动任务区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "setup-guide/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入引导服务原始结构",
      description: "data 直接传入后端原始响应，adapter 转换为 SetupGroup[]；同时演示英文 labels。",
      file: "setup-guide/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 柔和托盘与圆润步骤分组",
      description:
        'surface="classic" 风格：外层托盘表面配合内层分组卡片，适合仪表盘右上角引导挂件。',
      file: "setup-guide/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly SetupGroup[] | TSource",
      defaultValue: "—",
      description: "阶段分组数组，每组包含标题与子任务列表；为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly SetupGroup[]",
      defaultValue: "—",
      description: "把自有接口数据转换为分组数组；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有分组为 success，无分组为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "卡片标题，同时作为卡片的可访问名称。",
    },
    {
      name: "done",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已完成任务 id。",
    },
    {
      name: "defaultDone",
      type: "readonly string[]",
      defaultValue: "任务 done 字段",
      description: "非受控的初始已完成任务 id。",
    },
    {
      name: "openGroup",
      type: "string | null",
      defaultValue: "—",
      description: "受控的展开分组 id，null 表示全部折叠。",
    },
    {
      name: "defaultOpenGroup",
      type: "string | null",
      defaultValue: "首个未完成分组",
      description: "非受控的初始展开分组。",
    },
    { name: "minimized", type: "boolean", defaultValue: "—", description: "受控的整体折叠状态。" },
    {
      name: "defaultMinimized",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始折叠状态。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "labels",
      type: "Partial<SetupGuideLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖默认标题、编辑、展开 / 折叠 / 关闭按钮名称、进度名称与计数模板以及状态文案。",
    },
    {
      name: "onDoneChange",
      type: "(done: string[]) => void",
      defaultValue: "—",
      description: "勾选或取消任务时回调全部已完成任务 id。",
    },
    {
      name: "onOpenGroupChange",
      type: "(groupId: string | null) => void",
      defaultValue: "—",
      description: "展开分组变化时回调，含组内完成后自动展开下一组。",
    },
    {
      name: "onMinimizedChange",
      type: "(minimized: boolean) => void",
      defaultValue: "—",
      description: "点击折叠 / 展开引导按钮时回调。",
    },
    {
      name: "onEdit",
      type: "() => void",
      defaultValue: "—",
      description: "提供时标题栏渲染编辑按钮，点击回调。",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "—",
      description: "提供时标题栏渲染关闭按钮，点击回调。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "分组折叠头采用原生按钮与 aria-expanded 属性，子任务使用带状态语义的交互控件。",
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "进度同时以带名称的 progress 元素与文本计数呈现，展开收起动画遵循 prefers-reduced-motion。",
  ],
};
