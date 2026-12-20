/**
 * Kanban 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const KANBAN_DOC: ComponentDoc = {
  slug: "kanban",
  name: "Kanban",
  description:
    "极简可组合看板组件。数据由使用者提供（data 受控 / defaultData 非受控，可经 adapter 转换），支持卡片跨列/同列拖放与占位预览、整列手柄重排、白底列与框架列双风格、自定义卡片渲染、键盘无障碍操作，以及加载 / 空 / 错误状态与移动、新建、点击事件回调。",
  category: "display",
  registryName: "kanban",
  usage: `import { Kanban, type KanbanData } from "@/components/ui/kanban";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface BoardResponse {
  stages: { key: string; name: string }[];
  tasks: { id: string; stage: string; title: string; owner?: string }[];
}

const toKanbanData = (res: BoardResponse): KanbanData => ({
  columns: res.stages.map((stage) => ({ id: stage.key, title: stage.name })),
  items: res.tasks.map((task) => ({
    id: task.id,
    columnId: task.stage,
    title: task.title,
    assignee: task.owner,
  })),
});

export function TaskBoard({ response, isLoading, error, refetch, saveMove, createTask }: {
  response?: BoardResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  saveMove: (cardId: string, toColumnId: string, toIndex: number) => void;
  createTask: (columnId: string, title: string) => void;
}) {
  return (
    <Kanban
      aria-label="迭代看板"
      data={response}
      adapter={toKanbanData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onMoveItem={({ cardId, toColumnId, toIndex }) => saveMove(cardId, toColumnId, toIndex)}
      onAddItem={({ columnId, title }) => createTask(columnId, title)}
      onCardClick={(card) => openTask(card.id)}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "占位预览看板",
      description:
        "defaultData 非受控看板：拖拽时保留虚线占位槽，支持列头手柄整列重排；onMoveItem、onCardClick 与 onAddItem 只回调事件，新建卡片的 id 由使用者生成。",
      file: "kanban/basic.tsx",
    },
    {
      slug: "outlined",
      name: "描边徽章与动态拖拽",
      description:
        '使用 badgeStyle="outline" 与 showPlaceholder={false} 呈现清爽描边徽章与无占位轻盈拖放。',
      file: "kanban/outlined.tsx",
      directory: false,
    },
    {
      slug: "frame-columns",
      name: "柔灰等高框架列",
      description:
        '开启 variant="frame" 与 countAlign="end"，列头配状态图标，卡片通过 renderCard 渲染极简分类标签。',
      file: "kanban/frame-columns.tsx",
      directory: false,
    },
    {
      slug: "stacked-progress",
      name: "堆叠框架与单色进度条",
      description: "两行说明列头搭配内嵌 4px 单色进度条、负责人与百分比读数，清晰追踪阶段推进。",
      file: "kanban/stacked-progress.tsx",
      directory: false,
    },
    {
      slug: "roadmap",
      name: "功能路线图与互动投票",
      description:
        "列头展示语义状态色点（规划中 / 构建中 / 已发布），卡片组合两行摘要、进度条与可点击投票计数。",
      file: "kanban/roadmap.tsx",
      directory: false,
    },
    {
      slug: "optimistic",
      name: "紧凑单行与乐观更新回滚",
      description:
        "极简单行任务卡片，演示受控 data + onDataChange 下的乐观更新与异步保存失败自动回滚。",
      file: "kanban/optimistic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动看板区域的加载骨架、零列空态与带重试的错误态。",
      file: "kanban/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入工单系统结构",
      description:
        "data 直接传入工单接口原始结构，adapter 转换为 KanbanData，onDataChange 把移动结果写回原始结构；同时演示英文 labels。",
      file: "kanban/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "KanbanData | TSource",
      defaultValue: "—",
      description:
        "受控看板数据：columns（列配置，支持 icon、description、tone、showDot、wipLimit）与 items（卡片）；变更经 onDataChange 回传，写回后生效。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => KanbanData",
      defaultValue: "—",
      description: "把自有接口数据转换为 KanbanData；提供时 data 可以是任意结构。",
    },
    {
      name: "defaultData",
      type: "KanbanData",
      defaultValue: "—",
      description: "非受控初始看板数据，未传 data 时生效，拖放与新建由组件内部维护。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 columns 推导",
      description: "数据状态；省略时没有任何列为 empty，否则为 success。",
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
      description: "替换默认空态（零列）。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "variant",
      type: '"default" | "frame"',
      defaultValue: '"default"',
      description: "自适应白底列或等高灰底框架列。",
    },
    {
      name: "badgeStyle",
      type: '"soft" | "outline"',
      defaultValue: '"soft"',
      description: "优先级徽章风格。",
    },
    {
      name: "countAlign",
      type: '"inline" | "end"',
      defaultValue: '"inline"',
      description: "列计数徽章紧跟标题或推至列头最右。",
    },
    {
      name: "size",
      type: '"default" | "compact"',
      defaultValue: '"default"',
      description: "卡片密度。",
    },
    {
      name: "showPlaceholder",
      type: "boolean",
      defaultValue: "true",
      description: "拖拽卡片时在原位保留虚线占位槽。",
    },
    {
      name: "draggableColumns",
      type: "boolean",
      defaultValue: "true",
      description: "列头悬停显示手柄，可拖拽整列重排。",
    },
    {
      name: "renderCard",
      type: "(card: KanbanCardItem) => ReactNode",
      defaultValue: "—",
      description: "自定义卡片内容渲染函数，适配分类标签、进度条或路线图等场景。",
    },
    {
      name: "labels",
      type: "Partial<KanbanLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖看板名称、添加卡片、新建输入、列重排手柄、卡片无障碍名称、列空态、优先级与状态文案。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: 'labels.board（"看板"）',
      description: "看板地标名称；同页多个看板时请分别命名。",
    },
    {
      name: "onDataChange",
      type: "(data: KanbanData) => void",
      defaultValue: "—",
      description: "拖拽、键盘流转、列重排或新建后回传完整看板数据。",
    },
    {
      name: "onMoveItem",
      type: "(payload: KanbanMovePayload) => void",
      defaultValue: "—",
      description:
        "卡片跨列或同列重排时的结构化位移事件（cardId、fromColumnId、toColumnId、toIndex）。",
    },
    {
      name: "onCardClick",
      type: "(card: KanbanCardItem) => void",
      defaultValue: "—",
      description: "点击卡片或聚焦后按 Enter / 空格时触发。",
    },
    {
      name: "onAddItem",
      type: "(draft: KanbanAddPayload) => KanbanCardItem | void",
      defaultValue: "—",
      description:
        "提供时各列底部渲染「添加卡片」入口；返回新卡片由组件插入并经 onDataChange 回传，返回 void 时由使用者写入 data。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "看板根节点为带名称的 region 地标（默认「看板」，可经 aria-label 或 labels.board 覆盖）；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "所有卡片均支持键盘聚焦与左右方向键（ArrowLeft / ArrowRight）跨列流转，不依赖鼠标拖放。",
    "列头拖拽手柄在键盘聚焦时自动显现，配合清晰中文可访问名称与高对比度焦点环。",
  ],
};
