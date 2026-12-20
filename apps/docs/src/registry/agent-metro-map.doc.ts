import type { ComponentDoc } from "./registry.types";

export const AGENT_METRO_MAP_DOC: ComponentDoc = {
  slug: "agent-metro-map",
  name: "AgentMetroMap",
  description:
    "多智能体运行地铁线路图:每个智能体为一条 45° 八方向彩色线路,每个步骤为一座站点,换乘站标出交接点,像素列车实时推进。站点与线路由使用者提供并可经 adapter 转换,支持受控详情选择、审批回调与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-metro-map",
  usage: `import { AgentMetroMap, type AgentMetroMapData } from "@/components/ui/agent-metro-map";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface PipelineResponse {
  stages: { id: string; name: string; x: number; y: number; review?: boolean }[];
  workers: { id: string; name: string; route: string[]; cursor: string }[];
}

const toMetroMap = (res: PipelineResponse): AgentMetroMapData => ({
  stations: res.stages.map((s) => ({
    id: s.id,
    label: s.name,
    col: s.x,
    row: s.y,
    status: s.review ? "waiting" : undefined,
  })),
  lines: res.workers.map((w) => ({ id: w.id, name: w.name, stations: w.route, at: w.cursor })),
});

export function Release({ response, isLoading, error, refetch }: {
  response?: PipelineResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentMetroMap
      title="Ship v2.4"
      data={response}
      adapter={toMetroMap}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onApprove={(station) => approveStage(station.id)}
      onReject={(station) => rejectStage(station.id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "多智能体发布线路图",
      description:
        "六条智能体线路协同推进 v2.4 发布，共享换乘站完成工作交接，像素列车沿已达区间前行；悬停或点击图例聚焦单条线路，点击 Sign-off 可直接批准或拒绝。",
      file: "agent-metro-map/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动线路图区域的加载骨架、空态与带重试的错误态；标题在各状态下保持可见。",
      file: "agent-metro-map/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构与受控选择",
      description:
        "data 直接传入后端原始流水线结构，adapter 转换为 AgentMetroMapData；同时演示受控 selection 与英文 labels 覆盖。",
      file: "agent-metro-map/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentMetroMapData | TSource",
      defaultValue: "—",
      description:
        "线路图数据 { stations, lines }：站点 { id, label, col, row, labelSide?, status?, detail?, tools?, duration? }，线路 { id, name, stations, at?, status?, color?, model?, logo? }；缺少坐标或重复 id 会自动过滤，缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentMetroMapData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentMetroMapData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有有效站点为 success，否则为 empty。",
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
      defaultValue: '"智能体运行线路图"',
      description: "卡片标题，同时作为区域的可访问名称。",
    },
    {
      name: "selection",
      type: "MetroSelection",
      defaultValue: "—",
      description: "受控的详情选择：{ station } 或 { line }，null 表示关闭。",
    },
    {
      name: "defaultSelection",
      type: "MetroSelection",
      defaultValue: "null",
      description: "非受控的初始详情选择。",
    },
    {
      name: "labels",
      type: "Partial<AgentMetroMapLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖站点状态、换乘站、站序、审批按钮、详情卡名称与数据状态等内部文案。",
    },
    {
      name: "onSelectionChange",
      type: "(selection: MetroSelection) => void",
      defaultValue: "—",
      description: "打开或关闭站点与线路详情卡时回调，关闭时为 null。",
    },
    {
      name: "onApprove",
      type: "(station: MetroStation) => void",
      defaultValue: "—",
      description: "提供时待审批站点详情卡渲染「批准」按钮，点击后回调并关闭浮层。",
    },
    {
      name: "onReject",
      type: "(station: MetroStation) => void",
      defaultValue: "—",
      description: "提供时待审批站点详情卡渲染「拒绝」按钮，点击后回调并关闭浮层。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "区域以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "每个站点与每条图例线路均为带 aria-expanded 的原生按钮，按 Enter 或 Space 打开详情卡片。",
    "站点按钮播报名称、是否换乘站、经过线路与当前状态；线路按钮播报名称、模型与列车当前站次。",
    "打开待审批站点卡片时自动将焦点移至「批准」按钮；按 Escape 或点击外部关闭并归还焦点。",
    "线路轨迹、列车与装饰标签均标记为 aria-hidden，线路卡片内提供完整顺序站点列表。",
  ],
};
