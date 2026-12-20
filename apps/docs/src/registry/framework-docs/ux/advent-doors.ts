/** matt-advent-doors 的共享内核文档。 */
import type { KernelComponentDoc } from "../types";

const MARKUP = `<matt-advent-doors heading="十二月的小门" today="5" opened="1">
  <matt-advent-door day="1">热可可</matt-advent-door>
  <matt-advent-door day="2">闪光贴纸</matt-advent-door>
  <matt-advent-door day="3">三颗橘子</matt-advent-door>
  <matt-advent-door day="4">羊毛手套</matt-advent-door>
  <matt-advent-door day="5">一盒饼干</matt-advent-door>
  <matt-advent-door day="6">雪人挂件</matt-advent-door>
  <matt-advent-door day="7">香薰蜡烛</matt-advent-door>
  <matt-advent-door day="8">明信片</matt-advent-door>
</matt-advent-doors>`;

export const kernelDoc: KernelComponentDoc = {
  summary:
    "<matt-advent-doors> 以 <matt-advent-door> 子元素声明门的编号与内容，SSR 无 JS 时直接呈现内容格；升级后原地接管为可开启的门，开启状态写回 opened 并派发 change / matt-open / matt-locked 事件。",
  markup: MARKUP,
  sourceFiles: ["ux/advent-doors.ts"],
  api: [
    {
      name: "heading",
      type: "string",
      defaultValue: "—",
      description: "标题栏文字。",
    },
    {
      name: "today",
      type: "number",
      defaultValue: "全部可开启",
      description: "当前日期编号，编号大于它的门保持上锁。",
    },
    {
      name: "opened",
      type: "string（逗号分隔编号）",
      defaultValue: '""',
      description: "已开启编号；开启后自动写回，JS 属性 element.opened 为 number[]。",
    },
    { name: "columns", type: '"3" | "4" | "6"', defaultValue: '"4"', description: "每行门数。" },
    { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "尺寸。" },
    {
      name: "label-remaining / label-locked",
      type: "string（含 {count} / {days}）",
      defaultValue: "中文默认文案",
      description: "剩余计数与上锁提示的文案模板。",
    },
    {
      name: "label-door-locked / label-door-closed / label-door-open",
      type: "string（含 {day}）",
      defaultValue: "中文默认文案",
      description: "门按钮在三种状态下的无障碍名称模板。",
    },
    {
      name: "matt-advent-door[day]",
      type: "number",
      defaultValue: "必填",
      description: "门的编号；元素内容即开启后露出的惊喜内容。",
    },
    {
      name: "matt-advent-door[color]",
      type: "destructive | success | trail | warning | signal | info",
      defaultValue: "按编号轮换",
      description: "门面语义色，自动搭配对应前景色。",
    },
    {
      name: "change / matt-change",
      type: "CustomEvent<{ opened: number[] }>",
      defaultValue: "—",
      description: "开启集合变化时派发。",
    },
    {
      name: "matt-open",
      type: "CustomEvent<{ day: number; label: string }>",
      defaultValue: "—",
      description: "开启一扇门时派发。",
    },
    {
      name: "matt-locked",
      type: "CustomEvent<{ day: number; daysLeft: number }>",
      defaultValue: "—",
      description: "点击上锁的门时派发。",
    },
  ],
  interaction: {
    eventName: "change",
    readout: "(event as CustomEvent<{ opened: number[] }>).detail.opened",
  },
  examples: [
    {
      slug: "advent-doors-kernel-basic",
      name: "声明式门列表",
      description: "today 之前的门可开启，开启状态写回 opened 属性。",
      markup: MARKUP,
    },
    {
      slug: "advent-doors-kernel-labels",
      name: "文案模板与列数",
      description: 'label-* 模板切换为英文，columns="3" 改为三列。',
      markup: `<matt-advent-doors heading="Daily rewards" today="2" columns="3" label-remaining="{count} ready" label-locked="Unlocks in {days} days">
  <matt-advent-door day="1" color="success">10% off</matt-advent-door>
  <matt-advent-door day="2" color="trail">Free shipping</matt-advent-door>
  <matt-advent-door day="3" color="warning">Double points</matt-advent-door>
</matt-advent-doors>`,
    },
  ],
  accessibility: [
    "每扇门是原生 button，无障碍名称包含编号与状态，可开启的门带 aria-expanded；门内内容在开启前对读屏隐藏。",
    "开启与上锁提示经 aria-live 区域播报；disconnectedCallback 清理监听与提示计时器。",
    "转动与抖动动效遵循 prefers-reduced-motion；颜色只使用 --ui-* 语义色与前景色 Token。",
  ],
};
