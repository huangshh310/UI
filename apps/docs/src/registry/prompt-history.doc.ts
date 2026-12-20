import type { ComponentDoc } from "./registry.types";

export const PROMPT_HISTORY_DOC: ComponentDoc = {
  slug: "prompt-history",
  name: "Prompt History",
  category: "ai",
  registryName: "prompt-history",
  createdAt: "2026-12-18",
  description:
    "类 Git 轨道的对话提示词版本历史面板：版本树由使用者提供并可经 adapter 转换，编辑任意提示词经回调生成新版本分支，旧版本淡出保留且可一键切回；可选开启分支筛选搜索、同父版本词级 Diff 对比、收藏、失败重试与加载 / 空 / 错误状态。",
  usage: `import { PromptHistory, type PromptHistoryData, type PromptTurn } from "@/components/ui/prompt-history";

interface ThreadResponse {
  activeId: string;
  entries: { key: string; prev?: string; text: string; usd?: number }[];
}

const toHistory = (res: ThreadResponse): PromptHistoryData => ({
  head: res.activeId,
  turns: res.entries.map((e) => ({ id: e.key, parent: e.prev, prompt: e.text, cost: e.usd })),
});

export function ThreadHistory({
  response,
  isLoading,
  error,
  refetch,
  onBranch,
  onSwitch,
}: {
  response?: ThreadResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onBranch: (turn: PromptTurn, prompt: string) => void;
  onSwitch: (leaf: PromptTurn) => void;
}) {
  return (
    <PromptHistory
      chat="发布公告邮件"
      data={response}
      adapter={toHistory}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onEdit={onBranch}
      onOpen={onSwitch}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与 Git 轨道分支编辑",
      description:
        "默认 Clean 视觉预设：支持点击蓝色当前路径行内编辑并分叉出新版本轨道，点击淡出的历史分支一键切回该分支末端。",
      file: "prompt-history/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与实时写作态",
      description:
        '使用 surface="classic" 外托盘与胶囊徽标，演示 writing 状态的文字扫光、3×3 像素 Agent 对角闪烁及已中止分支状态。',
      file: "prompt-history/classic.tsx",
      directory: false,
    },
    {
      slug: "extensions",
      name: "扩展模式：分支筛选、检索与词级 Diff 对比",
      description:
        "开启 searchable、filterable、comparable 与收藏/失败重试回调：支持按当前分支/含变更文件/已收藏筛选，点击版本对比图标查看同父版本的提示词词级差异、文件变更与费用变化。",
      file: "prompt-history/extensions.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动历史列表区的加载骨架、空态与错误重试视图，头部标题始终保留。",
      file: "prompt-history/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端会话树响应，adapter 转换为 PromptHistoryData，并演示自定义 labels 与 formatCost。",
      file: "prompt-history/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "PromptHistoryData | TSource",
      defaultValue: "—",
      description:
        "提示词版本树数据（turns 与可选 head）；通过 parent 链路自动计算分支轨道与版本号。搭配 adapter 时可传任意源数据。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => PromptHistoryData",
      defaultValue: "—",
      description: "把自有接口数据转换为 PromptHistoryData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有提示词为 success，否则为 empty。",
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
      type: "Partial<PromptHistoryLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（统计、筛选、搜索、对比抽屉与状态文案等）。",
    },
    {
      name: "onEdit",
      type: "(turn: PromptTurn, prompt: string) => void",
      defaultValue: "—",
      description: "点击当前分支上的提示词并提交修改时触发，由使用者生成同父新版本。",
    },
    {
      name: "onOpen",
      type: "(turn: PromptTurn) => void",
      defaultValue: "—",
      description: "点击已切离的历史分支时触发，回调该分支的末端提示词。",
    },
    {
      name: "draft",
      type: "PromptDraft | null",
      defaultValue: "—",
      description: "外部驱动的非抢焦编辑草稿态（{ id, text }）。",
    },
    {
      name: "agent",
      type: "PromptAgent",
      defaultValue: "Assistant",
      description: "Agent 标识，用于生成确定性 3×3 像素徽记。",
    },
    {
      name: "chat",
      type: "string",
      defaultValue: "—",
      description: "标题旁显示的对话名称。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"Prompt History"',
      description: "面板标题；省略时取 labels.title。",
    },
    {
      name: "fileIcon",
      type: "(name: string) => ReactNode",
      defaultValue: "内置图标",
      description: "自定义文件类型图标。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "`$0.00`",
      description: "覆盖费用格式化函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 或 Classic 视觉预设。",
    },
    {
      name: "searchable",
      type: "boolean",
      defaultValue: "false",
      description: "启用关键词搜索框。",
    },
    {
      name: "filterable",
      type: "boolean",
      defaultValue: "false",
      description: "启用分支/文件/收藏筛选栏。",
    },
    {
      name: "comparable",
      type: "boolean",
      defaultValue: "false",
      description: "启用同父版本提示词词级 Diff 对比抽屉。",
    },
    {
      name: "filter",
      type: '"all" | "active" | "files" | "pinned"',
      defaultValue: "—",
      description: "受控的当前筛选条件。",
    },
    {
      name: "defaultFilter",
      type: '"all" | "active" | "files" | "pinned"',
      defaultValue: '"all"',
      description: "非受控初始筛选条件。",
    },
    {
      name: "onFilterChange",
      type: "(filter: PromptHistoryFilter) => void",
      defaultValue: "—",
      description: "筛选条件变更时触发。",
    },
    {
      name: "query",
      type: "string",
      defaultValue: "—",
      description: "受控的搜索关键词。",
    },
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
      description: "搜索关键词变更时触发。",
    },
    {
      name: "pinnedIds",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "已收藏的提示词 id 列表。",
    },
    {
      name: "onTogglePin",
      type: "(turn: PromptTurn) => void",
      defaultValue: "—",
      description: "提供时每行渲染收藏切换按钮。",
    },
    {
      name: "onRetryPrompt",
      type: "(turn: PromptTurn) => void",
      defaultValue: "—",
      description: "提供时失败或已中止的提示词渲染重试按钮。",
    },
  ],
  accessibility: [
    "提示词列表采用单 Tab 停靠点的语义化 <ol>，支持 ↑ / ↓ / Home / End 焦点游走与 Enter / Space 行内编辑或切回旧分支。",
    '当前 head 节点声明 aria-current="step"，头部计数区通过 aria-live="polite" 播报变更；加载态标记 aria-busy，错误态以 role=alert 播报；编辑框支持 Esc 取消并归还焦点。',
    "所有分支状态（失败徽标、已中止文案、v2/v3 版本号）均不仅靠颜色传达；全部轨道绘制、流光与像素闪烁动效受 prefers-reduced-motion 保护。",
  ],
};
