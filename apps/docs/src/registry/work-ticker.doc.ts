/**
 * WorkTicker 的文档数据：示例清单、API 表格、可访问性说明。
 */
import WorkTickerAgentRunDemo from "@/demos/work-ticker/agent-run";
import WorkTickerBasicDemo from "@/demos/work-ticker/basic";
import WorkTickerElapsedDemo from "@/demos/work-ticker/elapsed";
import type { ComponentDoc } from "./registry.types";

export const WORK_TICKER_DOC: ComponentDoc = {
  slug: "work-ticker",
  name: "WorkTicker",
  description:
    "单行高度的工作状态 ticker：agent 状态更新老虎机式滚动轮换，突发自动合并跳过中间帧，进行中状态带扫光并享受 850ms 最短停留，附免重渲染的秒级计时微件。",
  category: "ai",
  registryName: "work-ticker",
  dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { WorkTicker, WorkTickerElapsed } from "@/components/ui/work-ticker";
import { TerminalSquare } from "lucide-react";

export function Demo() {
  return (
    <div className="flex items-center gap-3">
      <WorkTicker
        item={{ id: "test", label: "运行 pnpm test", live: true, icon: TerminalSquare }}
      />
      <WorkTickerElapsed since={startedAt} />
    </div>
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "手动推送与突发合并",
      description:
        "点击逐条或突发三条推送状态，观察旧行向上滑出、新行下方滑入；突发时中间帧被合并跳过直接滚到最新，右侧计时同步走字。",
      file: "work-ticker/basic.tsx",
      Demo: WorkTickerBasicDemo,
    },
    {
      slug: "agent-run",
      name: "模拟 agent 自动运行",
      description:
        "按不均匀间隔自动到达的状态脚本，其中三连突发间隔仅 400ms（小于 850ms 最短停留），演示合并规则与完成后计时定格。",
      file: "work-ticker/agent-run.tsx",
      Demo: WorkTickerAgentRunDemo,
    },
    {
      slug: "elapsed",
      name: "免重渲染秒级计时",
      description:
        "WorkTickerElapsed 通过 ref 回调直写 DOM textContent，订阅共享秒级 tick；父组件渲染计数证明走字期间零重渲染，live=false 时定格。",
      file: "work-ticker/elapsed.tsx",
      Demo: WorkTickerElapsedDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "item",
      type: "WorkTickerItem",
      defaultValue: "必填",
      description:
        "当前状态：{ id, label, live?, icon? }。id/label/live/icon 任一变化视为新状态并触发轮换调度。",
    },
    {
      name: "item.live",
      type: "boolean",
      defaultValue: "false",
      description: "进行中状态：文案套 shimmer 扫光，且享受 850ms 最短停留防止刷屏抖动。",
    },
    {
      name: "item.icon",
      type: "ComponentType",
      defaultValue: "—",
      description: "行首图标组件（通常为 lucide 图标），以 size-3.5 渲染。",
    },
    {
      name: "showIcon",
      type: "boolean",
      defaultValue: "true",
      description: "是否渲染行首图标。",
    },
    {
      name: "since / live（WorkTickerElapsed）",
      type: "number / boolean",
      defaultValue: "必填 / true",
      description:
        "计时起点毫秒时间戳与是否走字；live=false 定格为挂载时刻的耗时。格式自适应 42s / 1m 05s / 1h 02m 05s。",
    },
  ],
  accessibility: [
    "容器为 role=status，当前状态文本以一份 sr-only 副本供屏幕阅读器播报；可视动画轨道标记 aria-hidden，避免滚动期间新旧两行重复朗读。",
    "prefers-reduced-motion 下跳过滑入滑出与等待，新状态立即替换文本；shimmer 扫光同样自动停用。",
    "WorkTickerElapsed 的走字直写 DOM 不触发重渲染，文本本身无播报语义，适合纯装饰性计时；需要播报时请自行以 aria-live 低频更新。",
  ],
};
