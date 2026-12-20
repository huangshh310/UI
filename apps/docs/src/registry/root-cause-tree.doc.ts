import type { ComponentDoc } from "./registry.types";

export const ROOT_CAUSE_TREE_DOC: ComponentDoc = {
  slug: "root-cause-tree",
  name: "Root Cause Tree",
  category: "ai",
  registryName: "root-cause-tree",
  createdAt: "2026-12-20",
  description:
    "以 OR/AND 逻辑门故障树呈现 AI Agent 逐项验证假设、排除干扰并自底向上点亮根因路径的过程。数据由使用者提供并可经 adapter 转换，配套证据面板、加载 / 空 / 错误状态与修复动作回调。",
  usage: `import { RootCauseTree, type RootCauseTreeData } from "@/components/ui/root-cause-tree";

interface IncidentReport {
  id: string;
  title: string;
  checks: { key: string; name: string; confirmed: boolean; note: string }[];
}

const toRootCause = (report: IncidentReport): RootCauseTreeData => ({
  id: report.id,
  title: report.title,
  gate: "or",
  children: report.checks.map((item) => ({
    id: item.key,
    title: item.name,
    status: item.confirmed ? "confirmed" : "ruled-out",
    verdict: item.note,
  })),
});

export function IncidentTree({ report, isLoading, error, refetch }: {
  report?: IncidentReport;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <RootCauseTree
      title="根因定位"
      data={report}
      adapter={toRootCause}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAction={(cause, action) => triggerRemediation(cause.id, action)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 故障树排查与证据面板",
      description:
        "支持点击任意假设节点切换证据与 DIFF 高亮、复制证据内容、隐藏已排除干扰分支，点击底部“重放排查过程”可观看自底向上点亮根因路径的动画。",
      file: "root-cause-tree/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态；顶栏标题在非成功状态下保持可见。",
      file: "root-cause-tree/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有诊断接口",
      description:
        "data 传入原始 CI 诊断报告并经 adapter 转换为 RootCauseTreeData，同时演示英文 labels 覆盖。",
      file: "root-cause-tree/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 经典托盘与紧凑节点",
      description:
        "采用微灰节点表面、圆角矩形 OR/AND 门控徽章以及托盘嵌套证据卡的 Classic 外观，保持清晰的信息层级。",
      file: "root-cause-tree/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "RootCauseTreeData | TSource",
      defaultValue: "—",
      description: "故障根节点及嵌套假设子树；支持 OR/AND 门控自动推导确认路径，缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => RootCauseTreeData",
      defaultValue: "—",
      description: "把自有诊断接口数据转换为 RootCauseTreeData。",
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
      name: "labels",
      type: "Partial<RootCauseTreeLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖节点状态标签、逻辑门读屏提示、动作按钮与数据状态文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"根因定位"',
      description: "顶栏标题，在加载、空、错误态下保持可见。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择清透白底卡片（clean）或微灰托盘与紧凑圆角（classic）外观。",
    },
    {
      name: "selectedId",
      type: "string | null",
      defaultValue: "—",
      description: "受控当前选中的假设节点 ID。",
    },
    {
      name: "defaultSelectedId",
      type: "string | null",
      defaultValue: "首个确认根因",
      description: "非受控初始选中的假设节点 ID。",
    },
    {
      name: "onSelectedIdChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "切换或取消选中节点时触发。",
    },
    {
      name: "hideRuledOut",
      type: "boolean",
      defaultValue: "—",
      description: "受控是否隐藏已排除分支。",
    },
    {
      name: "defaultHideRuledOut",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始是否隐藏已排除分支。",
    },
    {
      name: "onHideRuledOutChange",
      type: "(hide: boolean) => void",
      defaultValue: "—",
      description: "切换隐藏已排除分支开关时触发。",
    },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "m:ss",
      description: "自定义节点排查时间戳 at（毫秒）的展示格式。",
    },
    {
      name: "onAction",
      type: '(cause: CauseNode, action: "fix" | "retry") => void',
      defaultValue: "—",
      description: "传入后在已确认叶根因的证据面板显示重试与修复按钮；未提供时不渲染动作区。",
    },
  ],
  accessibility: [
    '故障树采用 role="tree" 与 role="treeitem" 单 Tab 停靠点，支持方向键（↑/↓/←/→）、Home/End 在节点间漫游，Enter/Space 切换选中，Esc 取消选中。',
    "加载态标记 aria-busy，错误态以 role=alert 播报；容器宽小于 520px 时自动切换为左侧缩进连线列表，证据代码块支持 Tab 聚焦与方向键滚动。",
    "遵循 prefers-reduced-motion：减弱动态效果时关闭加载旋转、排查闪烁与路径绘制动画。",
  ],
};
