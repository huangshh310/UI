import type { ComponentDoc } from "./registry.types";

export const AGENT_OVERLAP_MAP_DOC: ComponentDoc = {
  slug: "agent-overlap-map",
  name: "AgentOverlapMap",
  description:
    "以左右双列智能体芯片与居中冲突徽章呈现团队成员 AI 智能体的文件、配置与任务冲突：数据由使用者提供并可经 adapter 转换，按紧急度分色并以贝塞尔曲线相连，支持加载 / 空 / 错误状态与受控选择。",
  category: "ai",
  registryName: "agent-overlap-map",
  usage: `import { AgentOverlapMap, type AgentOverlapMapData } from "@/components/ui/agent-overlap-map";

interface OverlapResponse {
  members: { id: string; name: string; area?: string }[];
  items: {
    id: string;
    tag: string;
    summary: string;
    level: "high" | "medium" | "low";
    runners: { memberId: string; agent: string }[];
  }[];
}

const toOverlapData = (res: OverlapResponse): AgentOverlapMapData => ({
  people: res.members.map((m) => ({ id: m.id, name: m.name, note: m.area })),
  conflicts: res.items.map((c) => ({
    id: c.id,
    label: c.tag,
    title: c.summary,
    severity: c.level,
    sides: c.runners.map((r) => ({ personId: r.memberId, agentName: r.agent })),
  })),
});

export function Overlaps({ response, isLoading, error, refetch }: {
  response?: OverlapResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentOverlapMap
      title="智能体冲突图谱"
      data={response}
      adapter={toOverlapData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelectConflict={(id) => console.log("conflict:", id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "多成员智能体冲突图谱",
      description:
        "9 个活跃智能体分布在左右两侧，8 项冲突按紧急程度居中排列并以贝塞尔曲线相连；悬停或聚焦任意项聚焦相关链路，点击展开完整说明与涉及成员。",
      file: "agent-overlap-map/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏始终保持可见。",
      file: "agent-overlap-map/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入扫描接口结构，经 adapter 转换为 AgentOverlapMapData 并覆盖紧急度标签。",
      file: "agent-overlap-map/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentOverlapMapData | TSource",
      defaultValue: "—",
      description:
        "冲突图谱数据：包含 people、conflicts 与可选 harnesses；缺省或两者均为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentOverlapMapData",
      defaultValue: "—",
      description: "将自有接口数据转换为 AgentOverlapMapData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否为空自动推导。",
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
      description: "提供时错误态渲染重试按钮并触发回调。",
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
      name: "selectedConflictId",
      type: "string | null",
      defaultValue: "—",
      description: "受控模式下当前展开详情的冲突 ID。",
    },
    {
      name: "defaultSelectedConflictId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控模式下初始展开的冲突 ID。",
    },
    {
      name: "onSelectConflict",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "打开或关闭冲突详情卡片时触发。",
    },
    {
      name: "selectedPersonId",
      type: "string | null",
      defaultValue: "—",
      description: "受控模式下当前展开详情的成员 ID。",
    },
    {
      name: "defaultSelectedPersonId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控模式下初始展开的成员 ID。",
    },
    {
      name: "onSelectPerson",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "打开或关闭成员智能体详情卡片时触发。",
    },
    {
      name: "highlightedConflictId",
      type: "string | null",
      defaultValue: "—",
      description: "受控模式下当前高亮聚焦的冲突 ID。",
    },
    {
      name: "defaultHighlightedConflictId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控模式下初始高亮的冲突 ID。",
    },
    {
      name: "onHighlightConflict",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "指针悬停或键盘聚焦冲突徽章时触发。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "—",
      description: "图谱区域最小高度（px），随智能体与冲突数量自动增长。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"智能体冲突图谱"',
      description: "卡片标题与区域可访问名称。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "按当前语言环境分组",
      description: "格式化标题栏冲突数量展示。",
    },
    {
      name: "labels",
      type: "Partial<AgentOverlapMapLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖紧急度标签、同步提示、读屏模板与状态文案。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "所有智能体芯片与冲突徽章均为带 aria-expanded 的原生按钮，支持 Enter / Space 打开详情卡。",
    "按 Escape 关闭详情卡并将焦点还原至触发按钮，点击外部区域同样关闭。",
    "悬停与键盘聚焦均高亮当前冲突曲线并弱化其余项；曲线与像素标识均标记 aria-hidden。",
    "紧急度同时通过颜色、线型（轻微为虚线）与文字标签（需决策 / 需关注 / 轻微）表达。",
  ],
};
