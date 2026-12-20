/**
 * LiveClock 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const LIVE_CLOCK_DOC: ComponentDoc = {
  slug: "live-clock",
  name: "Live Clock",
  description:
    "从起始时间戳起每秒递增的紧凑时长文本：useSyncExternalStore 订阅模块级秒表，同页多个实例共享一次 interval、无活动实例时自动停止；提供 endedAt 即渲染静态时长并完全退订，useLiveNow 也可单独用于自定义实时渲染。",
  category: "display",
  registryName: "live-clock",
  usage: `import { LiveClock } from "@/components/ui/live-clock";

export function Example() {
  return <LiveClock startedAt={task.startedAt} />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "两条任务共享一只秒表",
      description: "两行实时时长同源同步递增，底层只有一次 interval；组件卸载后订阅随之释放。",
      file: "live-clock/basic.tsx",
    },
  ],
  api: [
    {
      name: "startedAt",
      type: "number",
      defaultValue: "—",
      description: "计时起始时间戳（毫秒）；未提供时不渲染",
    },
    {
      name: "endedAt",
      type: "number",
      defaultValue: "—",
      description: "结束时间戳（毫秒）：提供后渲染静态时长、不订阅时钟",
    },
    {
      name: "format",
      type: "(ms: number) => string",
      defaultValue: "Mm SSs / Hh MMm",
      description: "自定义时长格式化",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "合并到根节点 span 的类名；style、aria-* 等原生属性一并透传",
    },
    {
      name: "useLiveNow(active)",
      type: "hook",
      defaultValue: "—",
      description: "单独订阅实时时钟；active 为 true 时返回当前时间戳，否则 undefined",
    },
  ],
  accessibility: [
    '纯文本输出，读屏按常规文本播报；高频变化场景建议外层加 aria-live="off" 避免逐秒打断。',
    "无任何动画与闪烁效果，prefers-reduced-motion 无需额外处理。",
  ],
};
