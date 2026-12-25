import type { ComponentDoc } from "./registry.types";

export const THINKING_STATE_DOC: ComponentDoc = {
  slug: "thinking-state",
  name: "Thinking State",
  category: "ai",
  registryName: "thinking-state",
  createdAt: "2026-12-20",
  description:
    "AI 思考状态与分步推理过程组件：同时提供 minimal 极简字形微光标签与 timeline 分步时间线两种形态；内置字形裁切扫光、逐条步骤展开、来源徽章与可扩展引用，时间线支持受控与加载 / 空 / 错误状态。",
  usage: `import { ThinkingState, type ThinkingStep } from "@/components/ui/thinking-state";

// 推理服务返回的原始事件，字段命名由你的后端决定
interface ReasoningEvent {
  seq: number;
  summary: string;
  citations: { title: string; url: string }[];
}

const toSteps = (events: ReasoningEvent[]): ThinkingStep[] =>
  events.map((e) => ({
    id: String(e.seq),
    label: e.summary,
    sources: e.citations.map((c) => ({ label: c.title, href: c.url })),
  }));

export function Reasoning({ events, isLoading, error, retry }: {
  events?: ReasoningEvent[];
  isLoading: boolean;
  error?: string;
  retry: () => void;
}) {
  const [expanded, setExpanded] = useState(true);
  return (
    <ThinkingState
      data={events}
      adapter={toSteps}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={retry}
      expanded={expanded}
      onExpandedChange={setExpanded}
      collapseOnDone
      onDone={(seconds) => track("reasoning_done", seconds)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 分步推进与极简微光切换",
      description:
        "支持在分步推理时间线与 minimal 极简字形扫光标签之间切换；进行中标题与当前步骤均采用字形裁切微光动效。",
      file: "thinking-state/basic.tsx",
    },
    {
      slug: "minimal",
      name: "Minimal · 极简微光标签",
      description:
        "无装饰边框的 13px/18px 字形裁切扫光标签，支持纯文案、像素点阵与计时、以及完成态切换。",
      file: "thinking-state/minimal.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动时间线区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "thinking-state/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入推理事件流",
      description:
        "data 直接传入推理服务原始事件，adapter 转换为 ThinkingStep[]；同时演示 labels 英文化。",
      file: "thinking-state/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 受控展开与完成收起",
      description:
        "Classic 外观；expanded / onExpandedChange 受控，collapseOnDone 完成时经回调收起时间线。",
      file: "thinking-state/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"timeline" | "minimal"',
      defaultValue: '"timeline"',
      description: "展示形态：分步推理时间线或极简微光标签。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "labels.minimal",
      description: "minimal 形态下的自定义状态文案。",
    },
    {
      name: "done",
      type: "boolean",
      defaultValue: "false",
      description: "minimal 形态下是否进入完成态（停止扫光与计时）。",
    },
    {
      name: "showIndicator / showElapsed",
      type: "boolean",
      defaultValue: "false",
      description: "minimal 形态下是否附带像素点阵指示器或实时秒数计时。",
    },
    {
      name: "data",
      type: "ThinkingStep[] | TSource",
      defaultValue: "—",
      description: "思考步骤：label、可选 sources 与 moreSources；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ThinkingStep[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 ThinkingStep[]；提供时 data 可以是任意结构。",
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
      name: "stepMs",
      type: "number",
      defaultValue: "1300",
      description: "步骤逐条出现的间隔（毫秒）；0 表示一次性展示全部并直接完成。",
    },
    {
      name: "loop",
      type: "boolean",
      defaultValue: "false",
      description: "完成后是否在 2.8 秒后从头重播。",
    },
    {
      name: "collapseOnDone",
      type: "boolean",
      defaultValue: "false",
      description: "完成时自动收起时间线（经 onExpandedChange 上报）。",
    },
    {
      name: "expanded",
      type: "boolean",
      defaultValue: "—",
      description: "受控的时间线展开状态。",
    },
    {
      name: "defaultExpanded",
      type: "boolean",
      defaultValue: "true",
      description: "非受控的初始展开状态。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "外观风格。",
    },
    {
      name: "labels",
      type: "Partial<ThinkingStateLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖计时标题、完成行、更多来源与状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onExpandedChange",
      type: "(expanded: boolean) => void",
      defaultValue: "—",
      description: "点击标题栏或 collapseOnDone 收起时触发。",
    },
    {
      name: "onDone",
      type: "(seconds: number) => void",
      defaultValue: "—",
      description: "全部步骤展示完成时触发，参数为思考耗时（秒）。",
    },
  ],
  accessibility: [
    "标题栏为原生按钮，以 aria-expanded / aria-controls 关联时间线；时间线以 aria-live=polite 播报新步骤。",
    "来源链接只允许 http(s) 协议并在新窗口打开；加载态标记 aria-busy，错误态以 role=alert 播报并可重试。",
    "遵循 prefers-reduced-motion，关闭步骤入场、扫光与像素点动效。",
  ],
};
