import type { ComponentDoc } from "./registry.types";

export const SORTABLE_DOC: ComponentDoc = {
  slug: "sortable",
  name: "Sortable",
  description:
    "拖拽与键盘双通道可重排列表。条目由使用者提供并可经 adapter 从自有接口转换，顺序支持受控与非受控，含物理弹簧动画、网格平铺布局、嵌套分组排序、持久化失败回滚、可覆盖的读屏文案与加载 / 空 / 错误状态。交互行为来自工作区精确锁版本的 @ui-sdk/core 重排原语（ReorderList），安装时随组件一并登记依赖。",
  category: "navigation",
  registryName: "sortable",
  usage: `import { Sortable, type SortableItem } from "@/components/ui/sortable";

// 任务服务返回的原始结构，字段命名由你的后端决定
interface BacklogResponse {
  tickets: { key: string; summary: string; points: number }[];
  order: string[];
}

const toItems = (res: BacklogResponse): SortableItem[] =>
  res.tickets.map((ticket) => ({ id: ticket.key, title: ticket.summary, badge: \`\${ticket.points} pt\` }));

export function Backlog({ response, isLoading, error, refetch, saveOrder }: {
  response?: BacklogResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  saveOrder: (ids: string[]) => void;
}) {
  return (
    <Sortable
      ariaLabel="迭代待办顺序"
      variant="divided"
      showIndex
      data={response}
      adapter={toItems}
      value={response?.order}
      onValueChange={saveOrder}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "拖拽与键盘排序",
      description: "支持鼠标/触摸拖拽，以及空格拿起、方向键换位、空格放下、Esc 取消的纯键盘排序。",
      file: "sortable/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动列表区域的加载骨架、空态与带重试的错误态。",
      file: "sortable/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入任务服务原始结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 SortableItem[]；同时演示英文读屏 labels。",
      file: "sortable/adapter.tsx",
      directory: false,
    },
    {
      slug: "divided",
      name: "发丝分隔紧凑队列与实时序号",
      description:
        '使用 variant="divided"、density="compact" 与 showIndex 呈现高密度分隔线优先级队列。',
      file: "sortable/divided.tsx",
      directory: false,
    },
    {
      slug: "roadmap",
      name: "需求排期优先级重排",
      description: "支持拖拽与纯键盘 Space + 方向键重排产品迭代优先级列表。",
      file: "sortable/roadmap.tsx",
      directory: false,
    },
    {
      slug: "grid",
      name: "媒体资产网格排序",
      description:
        'layout="grid" 多列平铺：拖拽按二维最近邻落点插入，键盘 ArrowUp/Down 按列数跨行换位。',
      file: "sortable/grid.tsx",
    },
    {
      slug: "nested",
      name: "泳道嵌套分组排序",
      description:
        "外层实例排泳道、内层实例排组内卡片；跨组移动用行内「移动到下一组」动作按钮代替跨容器拖拽。",
      file: "sortable/nested.tsx",
    },
    {
      slug: "persisted",
      name: "持久化失败自动回滚",
      description: "受控模式下模拟 30% 保存失败率：服务端拒绝时回滚到旧顺序并展示错误提示行。",
      file: "sortable/persisted.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "SortableItem[] | TSource",
      defaultValue: "—",
      description: "排序条目，支持 subtitle、icon、badge 与 actions；为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => SortableItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为条目数组；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有条目为 success，无条目为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
    { name: "value", type: "string[]", defaultValue: "—", description: "受控条目 id 顺序。" },
    {
      name: "defaultValue",
      type: "string[]",
      defaultValue: "data 顺序",
      description: "非受控初始顺序。",
    },
    {
      name: "variant",
      type: '"cards" | "divided"',
      defaultValue: '"cards"',
      description: "列表容器外观：独立卡片组或发丝分隔列表。",
    },
    {
      name: "density",
      type: '"compact" | "comfortable"',
      defaultValue: '"comfortable"',
      description: "条目间距密度。",
    },
    {
      name: "layout",
      type: '"list" | "grid"',
      defaultValue: '"list"',
      description: "单列列表或多列网格平铺。",
    },
    {
      name: "showIndex",
      type: "boolean",
      defaultValue: "false",
      description: "是否在条目左侧显示实时更新的等宽序号。",
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: "labels.list",
      description: "列表无障碍名称。",
    },
    {
      name: "labels",
      type: "Partial<SortableLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖列表与条目的角色描述、键盘操作提示、移动播报模板与状态文案。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点类名。" },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式。" },
    {
      name: "onValueChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "顺序提交时回调新的 id 顺序。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "完整覆盖键鼠双通道排序，提供隐藏操作说明（aria-describedby）与 aria-live 顺序播报，说明与播报文案可经 labels 本地化。",
    "加载态标记 aria-busy，错误态以 role=alert 播报。",
    "网格布局下方向键换位遵循阅读顺序：左右键相邻换位，上下键按列数跨行换位，与指针二维落点语义一致。",
    "嵌套分组场景不依赖跨容器拖拽：跨组移动通过行内带 aria-label 的动作按钮完成，屏幕阅读器可明确感知目标组。",
  ],
};
