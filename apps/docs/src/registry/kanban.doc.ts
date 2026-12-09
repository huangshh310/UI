/**
 * Kanban 的文档数据。
 */
import KanbanBasicDemo from "@/demos/kanban/basic";
import KanbanFrameColumnsDemo from "@/demos/kanban/frame-columns";
import KanbanOptimisticDemo from "@/demos/kanban/optimistic";
import KanbanOutlinedDemo from "@/demos/kanban/outlined";
import KanbanRoadmapDemo from "@/demos/kanban/roadmap";
import KanbanStackedProgressDemo from "@/demos/kanban/stacked-progress";
import type { ComponentDoc } from "./registry.types";

export const KANBAN_DOC: ComponentDoc = {
  slug: "kanban",
  name: "Kanban",
  description:
    "极简可组合看板组件：支持卡片跨列/同列自由拖放与占位预览、整列手柄重排、自适应白底列与等高框架列双风格、自定义卡片渲染与键盘无障碍操作。",
  category: "display",
  registryName: "kanban",
  dependencies: ["class-variance-authority", "lucide-react"],
  usage: `import { Kanban } from "@/components/ui/kanban";

export function Demo() {
  return (
    <Kanban
      columns={[
        { id: "backlog", title: "待规划" },
        { id: "in-progress", title: "进行中" },
        { id: "done", title: "已完成" },
      ]}
      defaultItems={[
        { id: "1", columnId: "backlog", title: "接入身份认证流程", priority: "high", assignee: "林砚", meta: "1月10日" },
      ]}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "占位预览看板",
      description:
        "自适应高度纯白列卡，配合柔和着色优先级徽章、头像与截止日期，拖拽时保留虚线占位槽并支持列头手柄整列重排。",
      file: "kanban/basic.tsx",
      Demo: KanbanBasicDemo,
    },
    {
      slug: "outlined",
      name: "描边徽章与动态拖拽",
      description:
        '使用 badgeStyle="outline" 与 showPlaceholder={false} 呈现清爽描边徽章与无占位轻盈拖放。',
      file: "kanban/outlined.tsx",
      Demo: KanbanOutlinedDemo,
      directory: false,
    },
    {
      slug: "frame-columns",
      name: "柔灰等高框架列",
      description:
        '开启 variant="frame" 与 countAlign="end"，列头配状态图标，卡片通过 renderCard 渲染极简分类标签。',
      file: "kanban/frame-columns.tsx",
      Demo: KanbanFrameColumnsDemo,
      directory: false,
    },
    {
      slug: "stacked-progress",
      name: "堆叠框架与单色进度条",
      description: "两行说明列头搭配内嵌 4px 单色进度条、负责人与百分比读数，清晰追踪阶段推进。",
      file: "kanban/stacked-progress.tsx",
      Demo: KanbanStackedProgressDemo,
      directory: false,
    },
    {
      slug: "roadmap",
      name: "功能路线图与互动投票",
      description:
        "列头展示语义状态色点（规划中 / 构建中 / 已发布），卡片组合两行摘要、进度条与可点击投票计数。",
      file: "kanban/roadmap.tsx",
      Demo: KanbanRoadmapDemo,
      directory: false,
    },
    {
      slug: "optimistic",
      name: "紧凑单行与乐观更新回滚",
      description: "极简单行任务卡片，演示受控 onItemsChange 下的乐观更新与异步保存失败自动回滚。",
      file: "kanban/optimistic.tsx",
      Demo: KanbanOptimisticDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "columns / onColumnsChange",
      type: "KanbanColumnItem[] / (columns) => void",
      defaultValue: "必填",
      description: "列定义（支持 icon、description、tone、showDot、wipLimit）与整列重排回调",
    },
    {
      name: "items / defaultItems / onItemsChange / onMoveItem",
      type: "KanbanCardItem[] / callbacks",
      defaultValue: "[]",
      description: "受控或非受控卡片数据源、变更回调与结构化位移事件",
    },
    {
      name: "variant / badgeStyle / countAlign",
      type: '"default" | "frame" / "soft" | "outline" / "inline" | "end"',
      defaultValue: '"default" / "soft" / "inline"',
      description: "自适应白底列或等高灰底框架列、优先级徽章风格与计数徽章位置",
    },
    {
      name: "showPlaceholder / draggableColumns / allowQuickAdd",
      type: "boolean",
      defaultValue: "true / true / false",
      description: "拖拽占位虚线槽、列头悬停手柄整列重排与列底快速新建",
    },
    {
      name: "renderCard",
      type: "(card: KanbanCardItem) => ReactNode",
      defaultValue: "undefined",
      description: "自定义卡片内容渲染函数，快速适配分类标签、进度条或路线图等场景",
    },
  ],
  accessibility: [
    "所有卡片均支持键盘聚焦与左右方向键（ArrowLeft / ArrowRight）跨列流转，不依赖鼠标拖放。",
    "列头拖拽手柄在键盘聚焦时自动显现，配合清晰中文可访问名称与高对比度焦点环。",
  ],
};
