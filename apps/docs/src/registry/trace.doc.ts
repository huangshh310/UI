import type { ComponentDoc } from "./registry.types";

export const TRACE_DOC: ComponentDoc = {
  slug: "trace",
  name: "Trace",
  description:
    "可展开的步骤轨迹（Trace）与智能体运行瀑布图（RunTrace）：数据由使用者提供并可经 adapter 转换，支持树形步骤展开、Story / Steps 双视角切换、纹理聚合耗时分布条、重试分段与子代理括号轨道、Token 与费用汇总以及悬浮人工审批卡片。",
  category: "ai",
  registryName: "trace",
  usage: `import { Trace, type TraceNode } from "@/components/ui/trace";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface JobResponse {
  key: string;
  name: string;
  state: "queued" | "in_progress" | "passed" | "failed";
  log?: string;
}

const STATUS = { queued: "pending", in_progress: "running", passed: "success", failed: "failed" } as const;

const toTraceNodes = (jobs: JobResponse[]): TraceNode[] =>
  jobs.map((job) => ({
    id: job.key,
    title: job.name,
    status: STATUS[job.state],
    detail: job.log ? <pre>{job.log}</pre> : undefined,
  }));

export function PipelineTrace({ jobs, isLoading, error, refetch }: {
  jobs?: JobResponse[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  return (
    <Trace
      aria-label="CI 流水线"
      data={jobs}
      adapter={toTraceNodes}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      expanded={expanded}
      onExpandedChange={setExpanded}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "agent-run",
      name: "智能体运行轨迹",
      description: "一次完整的修复流程：搜索、读取、测试失败默认展开 diff 与日志、修复步骤运行中。",
      file: "trace/agent-run.tsx",
    },
    {
      slug: "run-waterfall",
      name: "运行瀑布图 · 人工审批与 Story / Steps 双视角",
      description:
        "基于 RunTrace：顶部纹理分布条呈现等待审批、模型思考、工具调用与重试耗时构成；支持在自然语言 Story 与技术 Steps 视角间切换，暂停节点上浮为带批准 / 拒绝按钮的审批卡片。",
      file: "trace/run-waterfall.tsx",
      directory: false,
    },
    {
      slug: "run-failed",
      name: "运行瀑布图 · 多段失败重试",
      description:
        'status="failed" 的已结束运行：同一轨道上并排绘制多段红色重试块，顶部主标题自动点名停在哪个失败步骤。',
      file: "trace/run-failed.tsx",
      directory: false,
    },
    {
      slug: "run-tokens",
      name: "运行瀑布图 · Token 与多币种费用嵌套",
      description:
        '默认打开 Steps 技术视角与欧元币种（currency="EUR"），按 depth 缩进展示子代理内部检索与重排步骤的单步 Token 与费用。',
      file: "trace/run-tokens.tsx",
      directory: false,
    },
    {
      slug: "ci-pipeline",
      name: "CI 流水线",
      description:
        "四个流水线任务，失败项默认展开日志；行尾重试按钮演示失败 → 运行中 → 成功的状态迁移，点击不触发展开。",
      file: "trace/ci-pipeline.tsx",
    },
    {
      slug: "subagents",
      name: "并行子代理",
      description: "父步骤嵌套三个并行子代理，受控展开状态配合缩进参考线呈现层级。",
      file: "trace/subagents.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动步骤区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "trace/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端流水线原始响应，adapter 递归转换为 TraceNode[]；同时演示 labels 覆盖状态徽章。",
      file: "trace/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TraceNode[] | TSource",
      defaultValue: "—",
      description:
        "步骤节点数组：id、title、status，可选 icon、detail、children、defaultExpanded、actions；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TraceNode[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 TraceNode[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有节点为 success，无节点为 empty。",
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
      name: "expanded",
      type: "string[]",
      defaultValue: "—",
      description: "受控展开的节点 id 列表。",
    },
    {
      name: "defaultExpanded",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控默认展开的节点 id 列表，与节点级 defaultExpanded 标记合并。",
    },
    {
      name: "labels",
      type: "Partial<TraceLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：pending、running、success、failed 状态徽章，region 根容器名称，以及 loading、empty、error、retry 状态文案。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "labels.region",
      description: "根容器无障碍名称。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名。" },
    {
      name: "onExpandedChange",
      type: "(expanded: string[]) => void",
      defaultValue: "—",
      description: "展开集合变化回调；受控模式下由使用者据此更新 expanded。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "view",
      type: '"story" | "steps"',
      defaultValue: "—",
      description: "RunTrace 受控视角模式：story 为自然语言叙事，steps 为技术步骤与 Token 成本。",
    },
    {
      name: "defaultView",
      type: '"story" | "steps"',
      defaultValue: '"story"',
      description: "RunTrace 非受控初始视角模式。",
    },
    {
      name: "rows",
      type: "number",
      defaultValue: "10",
      description: "RunTrace 列表发生内部滚动前最多展示的行数。",
    },
    {
      name: "flush",
      type: "boolean",
      defaultValue: "false",
      description: "RunTrace 是否无外框平铺填充父容器。",
    },
    {
      name: "currency",
      type: "string",
      defaultValue: '"USD"',
      description: "RunTrace 费用币种代码（如 USD、EUR、CNY）。",
    },
    {
      name: "waitingLabel",
      type: "string",
      defaultValue: "labels.waiting",
      description: "RunTrace 人工等待耗时在标题与图例中的展示文案。",
    },
    {
      name: "onViewChange",
      type: '(view: "story" | "steps") => void',
      defaultValue: "—",
      description: "RunTrace 切换 Story / Steps 视角时触发。",
    },
    {
      name: "onApprove",
      type: "(spanId: string) => void",
      defaultValue: "—",
      description: "RunTrace 点击审批卡片「批准」按钮时触发；未提供时不渲染该按钮。",
    },
    {
      name: "onDeny",
      type: "(spanId: string) => void",
      defaultValue: "—",
      description: "RunTrace 点击审批卡片「拒绝」按钮时触发；未提供时不渲染该按钮。",
    },
  ],
  accessibility: [
    "根容器为具名 region（aria-label 或 labels.region），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "可展开行使用原生 button 承载 aria-expanded 与 aria-controls，键盘 Enter / Space 均可切换。",
    "运行中、失败、排队等状态除颜色外均有文字徽章与差异化图标，色弱用户可分辨；徽章文案可经 labels 本地化。",
    "运行中的旋转指示与 chevron 展开动画均遵循 prefers-reduced-motion 降级为静态。",
  ],
};
