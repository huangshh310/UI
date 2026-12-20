import type { ComponentDoc } from "./registry.types";

export const AGENT_BOARD_DOC: ComponentDoc = {
  slug: "agent-board",
  name: "Agent Board",
  category: "ai",
  registryName: "agent-board",
  createdAt: "2026-12-12",
  description:
    "沿连线查看每个智能体参与的项目和产出。数据由使用者提供并可经 adapter 转换；支持受控选中高亮、待审核回调与加载 / 空 / 错误状态。",
  usage: `import { AgentBoard, type AgentBoardData } from "@/components/ui/agent-board";

interface TopologyResponse {
  workers: { id: string; name: string; active: boolean }[];
  repos: { id: string; name: string }[];
  events: { id: string; workerId: string; repoId: string; summary: string }[];
}

const toBoard = (res: TopologyResponse): AgentBoardData => ({
  agents: res.workers.map((w) => ({ id: w.id, name: w.name, status: w.active ? "working" : "idle" })),
  projects: res.repos,
  updates: res.events.map((e) => ({ id: e.id, agent: e.workerId, project: e.repoId, text: e.summary })),
});

export function WorkflowBoard({ response, isLoading, error, refetch, onApprove }: {
  response?: TopologyResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onApprove: (projectId: string) => void;
}) {
  return (
    <AgentBoard
      title="研发看板"
      data={response}
      adapter={toBoard}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onReview={(project) => onApprove(project.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "项目动态与审核",
      description:
        "悬停或聚焦卡片查看关联。点击结算服务的「审核」模拟确认合并，观察产出变化。演示仅更新本地数据。",
      file: "agent-board/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动看板数据区域的加载骨架、空态与带重试的错误态，标题在各状态下保持可见。",
      file: "agent-board/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入拓扑接口响应，adapter 转换为 AgentBoardData，同时演示英文 labels 覆盖与审核回调。",
      file: "agent-board/adapter.tsx",
      directory: false,
    },
    {
      slug: "projects",
      name: "仅显示智能体和项目",
      description: "省略产出列表时，保留两排卡片和项目间的工作关系。",
      file: "agent-board/projects.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentBoardData | TSource",
      defaultValue: "—",
      description:
        "看板数据，包含 agents、projects、updates 与可选 outputs；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentBoardData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AgentBoardData；提供时 data 可为任意类型。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "可选看板标题，提供时在各数据状态下保持可见。",
    },
    {
      name: "selected",
      type: "BoardSelection | null",
      defaultValue: "—",
      description: "受控的高亮选中卡片位置（row 与 index）。",
    },
    {
      name: "defaultSelected",
      type: "BoardSelection | null",
      defaultValue: "null",
      description: "非受控模式的初始高亮卡片位置。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "运行环境数字格式",
      description: "覆盖更新次数与产出数量的数值格式。",
    },
    {
      name: "labels",
      type: "Partial<AgentBoardLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖行标题、状态文案、审核按钮、读屏描述及加载 / 空 / 错误文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式类名。",
    },
    {
      name: "onSelectedChange",
      type: "(selection: BoardSelection | null) => void",
      defaultValue: "—",
      description: "悬停或聚焦卡片变更选中状态时触发。",
    },
    {
      name: "onReview",
      type: "(project: BoardProject) => void",
      defaultValue: "—",
      description: "点击审核按钮时传回对应项目；未提供时不渲染审核按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发；未提供时不渲染重试按钮。",
    },
  ],
  accessibility: [
    "Tab 可依次聚焦三排卡片和审核按钮，使用 Enter 或空格审核；加载态标记 aria-busy，错误态使用 role=alert。",
    "读屏软件可获取每张卡片的状态、数量及最新进展，并听到新增记录。",
    "窄屏下项目纵向排列，隐藏连线。开启减弱动态效果时停止光迹和数字滚动。",
  ],
};
