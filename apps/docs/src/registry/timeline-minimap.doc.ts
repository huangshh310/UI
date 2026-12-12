/**
 * TimelineMinimap 的文档数据：示例清单、API 表格、可访问性说明。
 */
import TimelineMinimapScrollSyncDemo from "@/demos/timeline-minimap/basic";
import TimelineMinimapStripMapDemo from "@/demos/timeline-minimap/stripmap";
import type { ComponentDoc } from "./registry.types";

export const TIMELINE_MINIMAP_DOC: ComponentDoc = {
  slug: "timeline-minimap",
  name: "TimelineMinimap",
  description:
    "长对话边缘的迷你导航轨：每条用户 prompt 一根细刻度条，悬停/聚焦鱼眼放大、邻居按距离阶梯衰减，浮层预览摘要，点击跳转；鱼眼与预览全部直写 DOM，滚动联动可借 stripMap 直写高亮，热路径零重渲染。",
  category: "ai",
  registryName: "timeline-minimap",
  dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { TimelineMinimap } from "@/components/ui/timeline-minimap";

export function Demo() {
  return (
    <TimelineMinimap
      items={turns.map((turn) => ({ id: turn.id, preview: turn.prompt }))}
      activeId={currentTurnId}
      onSelect={(id) => scrollToTurn(id)}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "滚动联动与点击跳转",
      description:
        "九轮长对话的受控用法：滚动视口时按回合位置推算 activeId 逐条点亮，点击刻度条平滑滚动到对应提问，悬停浮层预览提问摘要。",
      file: "timeline-minimap/basic.tsx",
      Demo: TimelineMinimapScrollSyncDemo,
    },
    {
      slug: "stripmap",
      name: "stripMap 热路径直写",
      description:
        "自动巡检播放：高亮更新完全绕过 React——巡检循环直写刻度条的 dataset.active，播放过程组件树零重渲染，与受控 activeId 用法形成对照。",
      file: "timeline-minimap/stripmap.tsx",
      Demo: TimelineMinimapStripMapDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "items",
      type: "TimelineMinimapItem[]",
      defaultValue: "—（必填）",
      description:
        "按时间顺序排列的条目：id 唯一标识，preview 为悬停/聚焦预览摘要（通常取 prompt 开头几十个字符），active 为非受控用法的初始高亮标记。",
    },
    {
      name: "activeId",
      type: "string",
      defaultValue: "items 中 active 标记的条目",
      description:
        "受控高亮的条目 id。传入后高亮完全受控；省略时回退到 items 上的 active 标记；两者都没有时高亮通道整体让位给 stripMap 外部直写。",
    },
    {
      name: "onSelect",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "点击刻度条或键盘 Enter/Space 确认时回调，通常用于滚动到对应消息。",
    },
    {
      name: "stripMap",
      type: "Map<string, HTMLElement>",
      defaultValue: "—",
      description:
        "可选的外部登记 Map：组件把每根刻度条按 item.id 登记进去，滚动联动等高频热路径据此直写 dataset.active 完成高亮，完全绕过 React 渲染。",
    },
  ],
  accessibility: [
    "导航语义 <nav> 地标，aria-label 默认带 useId 唯一后缀（「对话小地图 :rN:」），多实例页面互不撞名，可用 aria-label 属性覆盖。",
    '每根刻度条是 button 语义，可访问名称即预览摘要；当前阅读位置以 aria-current="location" 暴露。',
    "roving tabindex 管理 Tab 序：整轨只占一个 Tab 位，方向键/Home/End 在 bar 间移动焦点，边界夹取不循环。",
    "预览浮层 aria-hidden 纯视觉装饰，不造成重复播报；缩放与显隐动画遵循 prefers-reduced-motion 直接切换。",
    "鱼眼缩放与预览浮层的更新全部直写 DOM，指针悬停与焦点切换这些高频路径不触发 React 重渲染。",
  ],
};
