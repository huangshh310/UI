import type { ComponentDoc } from "./registry.types";

export const RATE_LIMIT_PLANNER_DOC: ComponentDoc = {
  slug: "rate-limit-planner",
  name: "Rate Limit Planner",
  category: "ai",
  registryName: "rate-limit-planner",
  createdAt: "2026-12-18",
  description:
    "24 小时 AI 任务限流排期器：基于余弦爬坡与指数半衰期模型叠加负载曲线，支持 adapter 数据适配、加载 / 空 / 错误状态，以红色斜线标出超限窗口，并提供拖拽/键盘微调、悬浮任务贡献拆解、排期前虚线预演、单步撤销、多维度限流与多配额池分流。",
  usage: `import { RateLimitPlanner, type RateLimitPlannerData } from "@/components/ui/rate-limit-planner";

interface QuotaPlanResponse {
  maxTpm: number;
  tasks: { id: string; title: string; startMin: number; peakTpm: number }[];
}

const toPlanData = (res: QuotaPlanResponse): RateLimitPlannerData => ({
  limit: res.maxTpm,
  buffer: 0.8,
  startHour: 6,
  runs: res.tasks.map((task) => ({
    id: task.id,
    name: task.title,
    start: task.startMin,
    peak: task.peakTpm,
  })),
});

export function Demo({ response, isLoading, error, refetch, onSave }: {
  response?: QuotaPlanResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onSave: (runs: RateLimitPlannerData["runs"]) => void;
}) {
  return (
    <RateLimitPlanner
      title="限流排期"
      data={response}
      adapter={toPlanData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRunsChange={onSave}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与超限窗口一键化解",
      description:
        "默认 Clean 视觉预设：展示运行中锁定任务扫光、红色斜线超限区、图表悬浮多任务贡献拆解、悬停“错峰排期 / 移至”虚线预演与单步撤销。",
      file: "rate-limit-planner/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "rate-limit-planner/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有配额接口结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 RateLimitPlannerData；同时演示 palette、formatValue 与 labels 覆盖。",
      file: "rate-limit-planner/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 风格与实测曲线对比",
      description:
        '使用 surface="classic" 柔和圆角与胶囊徽标，并传入 actual 实测采样点：now 时刻前绘制平滑实测实线，之后绘制计划虚线，并在底部汇总实测与计划偏差。',
      file: "rate-limit-planner/classic.tsx",
      directory: false,
    },
    {
      slug: "extensions",
      name: "全量调度扩展：多池分流、多维限流与约束模拟",
      description:
        "按需启用多配额池切换与跨池分流建议（pools）、TPM/RPM/并发多维度联合校验（metrics）、分段动态限额（limitSchedule）与禁排时段（blackoutWindows）、任务执行时间窗/手动锁钉/优先级（window/pinned/priority）、工作日/周末切换与限额倍率扩容模拟（capacityScales）。",
      file: "rate-limit-planner/extensions.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "RateLimitPlannerData | TSource",
      defaultValue: "—",
      description:
        "限流排期数据模型（runs、limit、buffer、startHour、now、actual、checkpoint、metrics、pools、blackoutWindows、limitSchedule、costPerMillionTokens）；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => RateLimitPlannerData",
      defaultValue: "—",
      description: "把自有接口数据转换为 RateLimitPlannerData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有 data 为 success，无 data 为 empty。",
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
      name: "runs",
      type: "readonly PlannedRun[]",
      defaultValue: "—",
      description: "受控排期任务列表（优先于 data.runs）。",
    },
    {
      name: "onRunsChange",
      type: "(runs: PlannedRun[]) => void",
      defaultValue: "—",
      description: "拖拽、编辑、错峰、添加、移除或撤销导致任务变更时触发。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"限流排期"',
      description: "面板标题，在非成功态保持可见。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面预设。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置任务色板",
      description: "任务未指定 color 时依次使用的颜色。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "紧凑速率格式",
      description: "覆盖速率与峰值数值的展示格式。",
    },
    {
      name: "labels",
      type: "Partial<RateLimitPlannerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部文案与数据状态提示。",
    },
    {
      name: "selected",
      type: "string",
      defaultValue: "—",
      description: "受控当前选中的任务 ID。",
    },
    {
      name: "defaultSelected",
      type: "string",
      defaultValue: "首个任务 ID",
      description: "非受控初始选中的任务 ID。",
    },
    {
      name: "onSelectedChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "选中任务切换时触发。",
    },
    {
      name: "today",
      type: '"weekdays" | "weekend"',
      defaultValue: "—",
      description: "受控日历视角。",
    },
    {
      name: "defaultToday",
      type: '"weekdays" | "weekend"',
      defaultValue: '"weekdays"',
      description: "非受控初始日历视角。",
    },
    {
      name: "onTodayChange",
      type: '(today: "weekdays" | "weekend") => void',
      defaultValue: "—",
      description: "切换工作日/周末视角时触发。",
    },
    {
      name: "showDayToggle",
      type: "boolean",
      defaultValue: "存在工作日/周末任务时自动显示",
      description: "强制显示工作日/周末切换控件。",
    },
    {
      name: "activeMetric",
      type: '"tpm" | "rpm" | "concurrency"',
      defaultValue: "—",
      description: "受控当前限流维度。",
    },
    {
      name: "defaultMetric",
      type: '"tpm" | "rpm" | "concurrency"',
      defaultValue: '"tpm"',
      description: "非受控初始限流维度。",
    },
    {
      name: "onActiveMetricChange",
      type: "(metric: RateLimitMetric) => void",
      defaultValue: "—",
      description: "切换限流维度时触发。",
    },
    {
      name: "activePool",
      type: "string",
      defaultValue: "—",
      description: "受控当前配额池 ID。",
    },
    {
      name: "defaultPool",
      type: "string",
      defaultValue: "首个配额池 ID",
      description: "非受控初始配额池 ID。",
    },
    {
      name: "onActivePoolChange",
      type: "(poolId: string) => void",
      defaultValue: "—",
      description: "切换配额池时触发。",
    },
    {
      name: "pinnable",
      type: "boolean",
      defaultValue: "false",
      description: "允许手动锁钉任务开始时间。",
    },
    {
      name: "capacityScales",
      type: "readonly number[]",
      defaultValue: "—",
      description: "What-if 限额倍率扩容模拟选项列表。",
    },
    {
      name: "capacityScale",
      type: "number",
      defaultValue: "—",
      description: "受控当前限额倍率。",
    },
    {
      name: "defaultCapacityScale",
      type: "number",
      defaultValue: "1",
      description: "非受控初始限额倍率。",
    },
    {
      name: "onCapacityScaleChange",
      type: "(scale: number) => void",
      defaultValue: "—",
      description: "切换限额倍率时触发。",
    },
  ],
  accessibility: [
    "根容器以标题关联 aria-labelledby，加载态标记 aria-busy，错误态以 role=alert 播报。",
    '每条任务轨采用 role="slider" 语义按钮，支持 ← / →（15 分钟）、Shift+← / → 与 PageUp / PageDown（1 小时）、Home / End（自动受任务 window 区间约束）、Enter 打开设置弹层与 Delete 移除任务。',
    '正在运行或手动锁钉的任务声明 aria-disabled="true" 阻止误拖；所有工具条切换组使用语义化 <fieldset> + aria-pressed，底栏摘要通过 aria-live="polite" 即时播报状态。',
    "超限状态、禁排时段与预演方案均同时通过纹理/虚线与文字标签传达；运行扫光、排期滑移与弹层过渡均遵循 prefers-reduced-motion。",
  ],
};
