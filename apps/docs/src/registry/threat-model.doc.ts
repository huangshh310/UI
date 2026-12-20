import type { ComponentDoc } from "./registry.types";

export const THREAT_MODEL_DOC: ComponentDoc = {
  slug: "threat-model",
  name: "Threat Model",
  category: "ai",
  registryName: "threat-model",
  createdAt: "2026-12-20",
  description:
    "智能体系统数据流与安全信任边界威胁建模图。数据由使用者提供并可经 adapter 转换，标注节点角色、加密/脱敏状态与跨边界高危风险，支持逐条核验与风险处置回调。",
  usage: `import { ThreatModel, type ThreatModelData } from "@/components/ui/threat-model";

interface AuditGraphResponse {
  actors: { id: string; label: string; kind: "person" | "agent" | "store" | "service"; col: number; row: number }[];
  zones: { id: string; title: string; members: string[] }[];
  edges: { id: string; src: string; dst: string; desc: string }[];
}

const toThreatData = (res: AuditGraphResponse): ThreatModelData => ({
  nodes: res.actors.map((a) => ({ id: a.id, name: a.label, kind: a.kind, col: a.col, row: a.row })),
  boundaries: res.zones.map((z) => ({ id: z.id, label: z.title, nodes: z.members })),
  flows: res.edges.map((e) => ({ id: e.id, from: e.src, to: e.dst, label: e.desc, encrypted: true })),
});

export function Demo({ response, isLoading, error, refetch, markResolved }: {
  response?: AuditGraphResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  markResolved: (flowId: string) => void;
}) {
  return (
    <ThreatModel
      title="数据流威胁模型"
      data={response}
      adapter={toThreatData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onResolve={(flowId) => markResolved(flowId)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 信任边界与高危风险处置",
      description: "受控管理已处置风险流列表，点击任意节点或数据流可查看修复建议并触发处置回调。",
      file: "threat-model/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "展示加载骨架、空态与带重试按钮的错误态，标题栏在各状态下保持可见。",
      file: "threat-model/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有安全审计接口",
      description: "通过 adapter 转换后端审计结构，同时自定义内部英文文案。",
      file: "threat-model/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · CI 沙箱权限模型",
      description: "Classic 托盘容器下的威胁模型图，未提供 onResolve 时不渲染修复按钮。",
      file: "threat-model/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ThreatModelData | TSource",
      defaultValue: "—",
      description: "包含 nodes、boundaries、flows 及可选 trace 的威胁模型数据；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ThreatModelData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ThreatModelData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时节点非空为 success，否则为 empty。",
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
      defaultValue: '"威胁模型"',
      description: "面板标题，同时作为 section 的可访问名称。",
    },
    {
      name: "canvasLabel",
      type: "string",
      defaultValue: "同 title",
      description: "画布横向滚动区域的无障碍名称。",
    },
    {
      name: "pace",
      type: "number",
      defaultValue: "1300",
      description: "数据流轮播高亮节拍（毫秒，范围 500~4000）。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉外观模式。",
    },
    {
      name: "selection",
      type: "ThreatModelSelection",
      defaultValue: "—",
      description: "受控的当前选中节点或数据流；null 表示收起详情。",
    },
    {
      name: "defaultSelection",
      type: "ThreatModelSelection",
      defaultValue: "null",
      description: "非受控的初始选中节点或数据流。",
    },
    {
      name: "resolvedIds",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已处置风险流 ID 列表。",
    },
    {
      name: "defaultResolvedIds",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控的初始已处置风险流 ID 列表。",
    },
    {
      name: "labels",
      type: "Partial<ThreatModelLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖风险等级、加密/脱敏文案、按钮文字及数据状态文案。",
    },
    {
      name: "onSelectionChange",
      type: "(selection: ThreatModelSelection) => void",
      defaultValue: "—",
      description: "选中节点或数据流变更时触发。",
    },
    {
      name: "onResolvedIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "已处置风险流 ID 列表更新时触发。",
    },
    {
      name: "onResolve",
      type: "(flowId: string, flow: ThreatFlow) => void",
      defaultValue: "—",
      description: "点击风险处置按钮时回调；未提供时不渲染该按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发。",
    },
  ],
  accessibility: [
    "面板以 section + aria-labelledby 关联标题，加载态标记 aria-busy，错误态通过 role=alert 播报。",
    "数据流与节点按钮提供清晰的风险等级文字标签与键盘焦点环，窄屏图表容器支持 tabIndex=0 键盘滚动。",
    "遵循 prefers-reduced-motion，减弱动态偏好下停用路径流动粒子动效与自动轮播。",
  ],
};
