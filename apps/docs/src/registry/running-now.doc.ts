import type { ComponentDoc } from "./registry.types";

export const RUNNING_NOW_DOC: ComponentDoc = {
  slug: "running-now",
  name: "Running Now",
  category: "ai",
  registryName: "running-now",
  createdAt: "2026-12-20",
  description:
    "适合嵌入顶栏或侧边栏的后台任务状态胶囊与展开浮层。任务数据由使用者提供并可经 adapter 转换，展示扇形步骤进度与加载 / 空 / 错误状态；暂停、继续、打开等动作只经回调触发，未提供回调时不渲染对应入口。",
  usage: `import { RunningNow, type RunningTask } from "@/components/ui/running-now";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface JobRecord {
  job_id: string;
  name: string;
  step: string;
  progress: [done: number, total: number];
  phase: "executing" | "awaiting_approval" | "suspended" | "finished";
}

const STATE = {
  executing: "running",
  awaiting_approval: "needs-you",
  suspended: "paused",
  finished: "done",
} as const;

const toTasks = (rows: JobRecord[]): RunningTask[] =>
  rows.map((row) => ({
    id: row.job_id,
    title: row.name,
    step: row.step,
    done: row.progress[0],
    total: row.progress[1],
    state: STATE[row.phase],
  }));

export function JobsIndicator({ jobs, isLoading, error, refetch }: {
  jobs?: JobRecord[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <RunningNow
      data={jobs}
      adapter={toTasks}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onPause={(id) => pauseJob(id)}
      onResume={(id) => resumeJob(id)}
      onOpen={(id) => openJob(id)}
      onOpenAll={() => openJobsPage()}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 顶栏胶囊与后台任务浮层",
      description:
        "展示运行中、待处理与已暂停三类后台任务；点击暂停/继续切换状态，点击待处理任务的「打开」完成审批并同步更新触发器计数。",
      file: "running-now/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 托盘浮层与嵌套任务列表",
      description:
        "采用柔和浅灰外托盘包裹内嵌任务卡片的 Classic 外观，底部点击「查看全部任务」可重置演示任务状态。",
      file: "running-now/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动浮层内任务列表的加载骨架、空态与带重试的错误态；触发胶囊与浮层标题保持可见。",
      file: "running-now/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有任务接口",
      description:
        "data 直接传入后端原始任务记录，adapter 转换为 RunningTask[]；同时演示 labels 覆盖为英文文案。",
      file: "running-now/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly RunningTask[] | TSource",
      defaultValue: "—",
      description:
        "组件数据（readonly RunningTask[]）；组件严格保留调用方顺序渲染；缺省或为空时浮层进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly RunningTask[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 readonly RunningTask[]；提供时 data 可以是任意结构。",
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
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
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
      defaultValue: "空态提示",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的浮层展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始展开状态。",
    },
    {
      name: "align",
      type: '"start" | "end"',
      defaultValue: '"end"',
      description: "浮层相对触发胶囊的水平对齐方向。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择一体白底卡片（clean）或外托盘嵌套列表（classic）外观。",
    },
    {
      name: "labels",
      type: "Partial<RunningNowLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、状态计数、按钮与加载/空/错误状态文案。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "浮层展开状态变化时触发。",
    },
    {
      name: "onPause",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "提供时运行中任务渲染暂停按钮。",
    },
    {
      name: "onResume",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "提供时已暂停任务渲染继续按钮。",
    },
    {
      name: "onOpen",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "提供时任务行可点击打开，待处理任务渲染「打开」按钮；未提供时任务行为纯展示。",
    },
    {
      name: "onOpenAll",
      type: "() => void",
      defaultValue: "—",
      description: "提供时浮层底部渲染「查看全部任务」按钮。",
    },
  ],
  accessibility: [
    '触发按钮声明 aria-haspopup="dialog"、aria-expanded 与 aria-controls，窄屏下将状态文字转为 sr-only 保持完整无障碍名称。',
    '展开浮层使用 role="dialog" 与 aria-labelledby，支持 ArrowUp / ArrowDown / Home / End 在任务行间移动焦点，按 Escape 关闭并恢复焦点到触发按钮。',
    '内置 aria-live="polite" 区域实时播报运行中与待处理任务数量变化，任务列表容器支持键盘滚动。',
    '加载态在浮层内标记 aria-busy 并提供读屏文案，错误态以 role="alert" 播报并提供重试按钮。',
  ],
};
