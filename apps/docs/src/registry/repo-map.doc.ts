import type { ComponentDoc } from "./registry.types";

export const REPO_MAP_DOC: ComponentDoc = {
  slug: "repo-map",
  name: "Repo Map",
  category: "ai",
  registryName: "repo-map",
  createdAt: "2026-12-18",
  description:
    "多智能体协作代码仓库矩形树图：采用 Squarified Treemap 按代码行数、改动量或 Token 权重布局目录与文件，支持 adapter 数据适配、加载 / 空 / 错误状态，实时呈现 Agent 写入扫光、虚线读取、变更增删行与多方写入冲突警示。",
  usage: `import { RepoMap, type RepoMapData } from "@/components/ui/repo-map";

interface TreeSnapshot {
  entries: { filePath: string; loc: number }[];
  workers: { key: string; name: string; activePath?: string }[];
}

const toRepoMap = (res: TreeSnapshot): RepoMapData => ({
  files: res.entries.map((e) => ({ path: e.filePath, lines: e.loc })),
  agents: res.workers.map((w) => ({ id: w.key, name: w.name, file: w.activePath, action: "edit" })),
});

export function Demo({ snapshot, isLoading, error, refetch }: {
  snapshot?: TreeSnapshot; isLoading: boolean; error?: string; refetch: () => void;
}) {
  return (
    <RepoMap
      title="acme/web"
      branch="feat/token-refresh"
      data={snapshot}
      adapter={toRepoMap}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelectFile={(file) => console.info(file.path)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与多智能体实时轨迹",
      description:
        "默认 Clean 视觉预设：按目录分组呈现 21 个文件图块，支持点击 Agent 筛选高亮关联文件、悬停与键盘游走查看文件卡，以及步进切换编辑/冲突/化解状态。",
      file: "repo-map/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；仓库标题与分支栏在非成功态保持可见。",
      file: "repo-map/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有快照结构",
      description:
        "data 直接传入后端树快照，adapter 转换为 RepoMapData；同时演示 palette、formatValue 与 labels 覆盖。",
      file: "repo-map/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 卡片风格与双 Agent 写入冲突",
      description:
        '使用 surface="classic" 悬浮卡片与胶囊徽章，展示两位 Agent 同时写入 src/lib/session.ts 时的橙色脉冲冲突警示与顶栏冲突计数。',
      file: "repo-map/classic.tsx",
      directory: false,
    },
    {
      slug: "extensions",
      name: "扩展模式：路径搜索、权重切换、目录下钻与文件检视栏",
      description:
        "按需启用 searchable、filterable（已变更/活动中/冲突）、weightModes（行数/改动量/Tokens）、depthOptions（1/2/3 级）、drillable 目录下钻聚焦与 inspectable 底部详情栏。",
      file: "repo-map/extensions.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "RepoMapData | TSource",
      defaultValue: "—",
      description: "仓库文件与协作智能体数据（files、agents）；缺省或文件为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => RepoMapData",
      defaultValue: "—",
      description: "把自有接口数据转换为 RepoMapData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有文件数据为 success，无数据时为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
      name: "title",
      type: "ReactNode",
      defaultValue: '"仓库代码地图"',
      description: "仓库名称标题。",
    },
    { name: "branch", type: "ReactNode", defaultValue: "—", description: "分支名称徽章。" },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面预设。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置色板",
      description: "Agent 未指定 color 时依次使用的颜色。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "本地整数分组",
      description: "覆盖行数、Token 数、变更计数等数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<RepoMapLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部文案与数据状态提示。",
    },
    {
      name: "selectedAgent",
      type: "string | null",
      defaultValue: "—",
      description: "受控当前选中的 Agent ID。",
    },
    {
      name: "defaultSelectedAgent",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始选中的 Agent ID。",
    },
    {
      name: "onSelectedAgentChange",
      type: "(agentId: string | null) => void",
      defaultValue: "—",
      description: "切换 Agent 筛选高亮时触发。",
    },
    {
      name: "onSelectFile",
      type: "(file: RepoFile) => void",
      defaultValue: "—",
      description: "点击文件图块时回调对应文件数据。",
    },
    {
      name: "searchable",
      type: "boolean",
      defaultValue: "false",
      description: "开启路径实时检索输入框。",
    },
    { name: "query", type: "string", defaultValue: "—", description: "受控搜索关键词。" },
    {
      name: "defaultQuery",
      type: "string",
      defaultValue: '""',
      description: "非受控初始搜索关键词。",
    },
    {
      name: "onQueryChange",
      type: "(query: string) => void",
      defaultValue: "—",
      description: "搜索关键词变化时触发。",
    },
    {
      name: "filterable",
      type: "boolean",
      defaultValue: "false",
      description: "开启状态筛选组（全部 / 已变更 / 活动中 / 冲突）。",
    },
    {
      name: "statusFilter",
      type: '"all" | "changed" | "active" | "conflict"',
      defaultValue: "—",
      description: "受控状态筛选值。",
    },
    {
      name: "defaultStatusFilter",
      type: '"all" | "changed" | "active" | "conflict"',
      defaultValue: '"all"',
      description: "非受控初始状态筛选值。",
    },
    {
      name: "onStatusFilterChange",
      type: "(filter: RepoMapStatusFilter) => void",
      defaultValue: "—",
      description: "状态筛选变化时触发。",
    },
    {
      name: "weightModes",
      type: 'readonly ("lines" | "churn" | "tokens")[]',
      defaultValue: "—",
      description: "提供多于一项时渲染面积权重切换条。",
    },
    {
      name: "weightMode",
      type: '"lines" | "churn" | "tokens"',
      defaultValue: "—",
      description: "受控面积权重维度。",
    },
    {
      name: "defaultWeightMode",
      type: '"lines" | "churn" | "tokens"',
      defaultValue: '"lines"',
      description: "非受控初始面积权重维度。",
    },
    {
      name: "onWeightModeChange",
      type: "(mode: RepoMapWeightMode) => void",
      defaultValue: "—",
      description: "面积权重维度切换时触发。",
    },
    {
      name: "depthOptions",
      type: "readonly number[]",
      defaultValue: "—",
      description: "提供多于一项时渲染目录聚合深度切换条。",
    },
    { name: "depth", type: "number", defaultValue: "—", description: "受控目录聚合深度。" },
    {
      name: "defaultDepth",
      type: "number",
      defaultValue: "2",
      description: "非受控初始目录聚合深度。",
    },
    {
      name: "onDepthChange",
      type: "(depth: number) => void",
      defaultValue: "—",
      description: "目录聚合深度变化时触发。",
    },
    {
      name: "drillable",
      type: "boolean",
      defaultValue: "false",
      description: "开启点击目录标题下钻聚焦该目录。",
    },
    {
      name: "drilledFolder",
      type: "string | null",
      defaultValue: "—",
      description: "受控当前下钻目录。",
    },
    {
      name: "defaultDrilledFolder",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始下钻目录。",
    },
    {
      name: "onDrilledFolderChange",
      type: "(folder: string | null) => void",
      defaultValue: "—",
      description: "下钻目录变化时触发。",
    },
    {
      name: "inspectable",
      type: "boolean",
      defaultValue: "false",
      description: "点击文件后在底部展开文件检视栏。",
    },
  ],
  accessibility: [
    "根容器以标题关联 aria-labelledby，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "文件图块采用 Roving Tabindex 单停靠点键盘管理，支持 ← / → / ↑ / ↓ / Home / End 游走并联动显示文件详情卡，Esc 隐藏提示卡并清除筛选。",
    "每个文件按钮的 aria-label 完整播报路径、行数、活跃 Agent 与增删行数；Agent 筛选按钮声明 aria-pressed 与涉及文件数。",
    '内置 aria-live="polite" 播报当前智能体操作位置；编辑扫光、像素闪烁与冲突脉冲均遵循 prefers-reduced-motion。',
  ],
};
