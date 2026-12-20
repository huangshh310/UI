import type { ComponentDoc } from "./registry.types";

export const TIPS_PANEL_DOC: ComponentDoc = {
  slug: "tips-panel",
  name: "Tips Panel",
  description:
    "大卡片中的三列短提示网格。提示列表由使用者提供并可经 adapter 从自有接口转换；每条提示带一个可执行动作，完成后原地转为绿色对勾、计数逐位滚动，支持受控完成态、加载 / 空 / 错误状态与整体关闭。",
  category: "ai",
  registryName: "tips-panel",
  createdAt: "2026-12-12",
  usage: `import { TipsPanel, type TipsPanelItem } from "@/components/ui/tips-panel";

interface OnboardingResponse {
  items: { code: string; heading: string; copy: string; cta: string; completed?: boolean }[];
}

const toTips = (res: OnboardingResponse): TipsPanelItem[] =>
  res.items.map((item) => ({
    id: item.code,
    title: item.heading,
    description: item.copy,
    actionLabel: item.cta,
    done: item.completed,
  }));

export function OnboardingTips({ response, isLoading, error, refetch, onRunTip, onDismiss }: {
  response?: OnboardingResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onRunTip: (id: string) => void;
  onDismiss: () => void;
}) {
  return (
    <TipsPanel
      title="小提示"
      data={response}
      adapter={toTips}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAction={(id) => onRunTip(id)}
      onClose={onDismiss}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三列上手提示网格",
      description:
        "六条提示含白底灰边与黑底两类动作按钮；点击后按钮变为绿色「已完成」、标题与描述变淡，右上角计数逐位滚动 +1，全部完成时出现绿色徽章。",
      file: "tips-panel/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动提示区域的加载骨架、空态与带重试的错误态；标题与副标题在各状态下保持可见。",
      file: "tips-panel/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入接口结构与受控完成态",
      description:
        "data 直接传入后端原始响应，adapter 转换为 TipsPanelItem[]；同时演示 doneIds 受控模式与英文 labels 覆盖。",
      file: "tips-panel/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TipsPanelItem[] | TSource",
      defaultValue: "—",
      description: "提示条目数组或自有接口源数据；为空或省略时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TipsPanelItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 TipsPanelItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有条目为 success，空数组或无数据为 empty。",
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
      defaultValue: "labels.title",
      description: "面板标题，非成功态保持可见。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题下方说明。",
    },
    {
      name: "doneIds",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已完成提示 id 列表。",
    },
    {
      name: "defaultDoneIds",
      type: "readonly string[]",
      defaultValue: "按条目 done 字段推导",
      description: "非受控模式的初始已完成提示 id 列表。",
    },
    {
      name: "labels",
      type: "Partial<TipsPanelLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、默认动作、完成态、计数、网格名称、关闭按钮与数据状态文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onDoneIdsChange",
      type: "(doneIds: string[]) => void",
      defaultValue: "—",
      description: "已完成提示 id 列表变更时触发。",
    },
    {
      name: "onAction",
      type: "(id: string, item: TipsPanelItem) => void",
      defaultValue: "—",
      description: "执行某条提示的动作时触发，回传条目 id 与完整条目数据。",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "—",
      description: "点击「不再显示」时触发；提供后才渲染底部关闭区。",
    },
  ],
  accessibility: [
    "根节点使用 section 并经 aria-labelledby 绑定标题；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "提示网格带 group 名称；每条提示的动作是原生 button，完成后禁用并显示完成文案，避免重复触发。",
    "完成态同时使用绿色对勾、文字变淡与文案变化表达，不只依赖颜色；全部完成时标题旁出现徽章。",
    "完成计数对读屏完整播报进度，逐位滚动的数字列全部 aria-hidden；过渡遵循 prefers-reduced-motion。",
  ],
};
