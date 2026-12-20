import type { ComponentDoc } from "./registry.types";

export const GUARDRAIL_FUNNEL_DOC: ComponentDoc = {
  slug: "guardrail-funnel",
  name: "Guardrail Funnel",
  category: "ai",
  registryName: "guardrail-funnel",
  createdAt: "2026-12-17",
  description:
    "以居中阶梯漏斗展示智能体流量依次经过输入检查、敏感信息脱敏、工具权限校验与输出检查的通过与拦截分布。数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态与人工放行回调。",
  usage: `import { GuardrailFunnel, type GuardrailFunnelData } from "@/components/ui/guardrail-funnel";

interface PolicyReport {
  layers: { key: string; name: string; ok: number; blocked?: number }[];
}

const toFunnel = (res: PolicyReport): GuardrailFunnelData => ({
  stages: res.layers.map((l) => ({
    id: l.key,
    label: l.name,
    passed: l.ok,
    blocked: l.blocked,
  })),
});

export function SafetyMonitor({ report, isLoading, error, refetch }: {
  report?: PolicyReport;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <GuardrailFunnel
      title="安全护栏"
      agent="客服智能体"
      live
      data={report}
      adapter={toFunnel}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAction={(stageId, exampleId) => allowOnce(stageId, exampleId)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "客服智能体护栏",
      description:
        "完整 6 阶段漏斗：左右两翼表示拦截减量，居中紫色胶囊表示敏感信息脱敏改写。支持切换 1h / 24h / 7d 时段，并经 onAction 回调处理放行。",
      file: "guardrail-funnel/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态，顶部标题栏与时间范围切换器保持可见。",
      file: "guardrail-funnel/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入策略引擎接口响应，经 adapter 转换为 GuardrailFunnelData；同时演示 formatValue 与英文 labels。",
      file: "guardrail-funnel/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 实底风格",
      description:
        '切换 surface="classic" 使用实底分段器轨道、柔和填充详情卡与高对比胶囊操作按钮，适合运维与发布审查控制台。',
      file: "guardrail-funnel/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "GuardrailFunnelData | TSource",
      defaultValue: "—",
      description: "护栏漏斗数据（含 stages 有序阶段数组）；缺省或阶段为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => GuardrailFunnelData",
      defaultValue: "—",
      description: "将自有接口数据转换为 GuardrailFunnelData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有阶段为 success，否则为 empty。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: '"安全护栏"',
      description: "顶部栏主标题。",
    },
    {
      name: "agent",
      type: "string",
      defaultValue: "—",
      description: "被监控的智能体名称，渲染为带像素点阵徽标的胶囊。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description: "是否处于实时监控态，开启后显示脉动绿点与点阵微动。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "卡片表面与按钮视觉风格预设。",
    },
    {
      name: "ranges",
      type: "readonly GuardrailRangeOption[]",
      defaultValue: "—",
      description: "顶部时间范围分段切换器选项。",
    },
    {
      name: "range",
      type: "string",
      defaultValue: "—",
      description: "受控的当前时间范围 ID。",
    },
    {
      name: "defaultRange",
      type: "string",
      defaultValue: "ranges[0].id",
      description: "非受控的初始时间范围 ID。",
    },
    {
      name: "onRangeChange",
      type: "(rangeId: string) => void",
      defaultValue: "—",
      description: "切换时间范围时触发。",
    },
    {
      name: "stage",
      type: "string",
      defaultValue: "—",
      description: "受控的当前选中阶段 ID。",
    },
    {
      name: "defaultStage",
      type: "string",
      defaultValue: "首个含样本的阶段",
      description: "非受控的初始选中阶段 ID。",
    },
    {
      name: "onStageChange",
      type: "(stageId: string) => void",
      defaultValue: "—",
      description: "锁定选中阶段变化时触发。",
    },
    {
      name: "onAction",
      type: "(stageId: string, exampleId: string) => void",
      defaultValue: "—",
      description: "点击样本操作按钮时触发；未提供时不渲染动作按钮。",
    },
    {
      name: "detailSlots",
      type: "number",
      defaultValue: "3",
      description: "底部详情区固定槽位数，确保切换不同阶段时不产生高度跳动。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "Intl.NumberFormat",
      description: "覆盖数量格式化函数。",
    },
    {
      name: "labels",
      type: "Partial<GuardrailFunnelLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（标题、实时、拦截、已改写、已放行、播报与状态文案等）。",
    },
  ],
  accessibility: [
    "根节点是以标题命名的 section（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "阶段列表使用 WAI-ARIA listbox 与 aria-activedescendant，Tab 单次进入后可用上下方向键、Home 与 End 游走预览详情，Enter / Space 锁定当前阶段，Escape 返回已锁定阶段。",
    "时间范围切换器使用 radiogroup 语义；阶段切换、时段切换与人工放行均通过礼貌级 live region 播报。",
    "脱敏样本同时提供 match 与 replace 时，组件仅向 DOM 输出脱敏后的 replace 文本，原始敏感数据不会进入 DOM。",
  ],
};
