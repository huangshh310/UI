/**
 * WorkTicker 示例数据：状态脚本、自动运行时间轴与计时预设。
 */
import type { WorkTickerItem } from "@matt-ui/ui";
import { Bot, CircleCheck, FileSearch, PencilLine, TerminalSquare, Wrench } from "lucide-react";

export const WORK_TICKER_SCRIPT: readonly WorkTickerItem[] = [
  { id: "read", label: "读取 src/components/button.tsx…", live: true, icon: FileSearch },
  { id: "edit", label: "编辑 button.variants.ts", live: true, icon: PencilLine },
  { id: "test", label: "运行 pnpm test", live: true, icon: TerminalSquare },
  { id: "fix", label: "修复 2 个类型错误", live: true, icon: Wrench },
  { id: "done", label: "全部检查通过", live: false, icon: CircleCheck },
];

export interface WorkTickerTimelineEntry {
  at: number;
  item: WorkTickerItem;
}

/** 状态脚本：到达间隔（毫秒）刻意不均匀，400ms 的三连用于演示突发合并 */
export const WORK_TICKER_TIMELINE: readonly WorkTickerTimelineEntry[] = [
  { at: 0, item: { id: "plan", label: "规划修改方案…", live: true, icon: Bot } },
  {
    at: 1200,
    item: { id: "read", label: "读取 packages/ui/src/components…", live: true, icon: FileSearch },
  },
  // 三连突发：间隔只有 400ms，小于 850ms 最短停留，中间帧会被合并跳过
  { at: 2400, item: { id: "scan", label: "扫描依赖引用…", live: true, icon: FileSearch } },
  { at: 2800, item: { id: "edit", label: "编辑 work-ticker.tsx", live: true, icon: PencilLine } },
  { at: 3200, item: { id: "edit-types", label: "同步更新类型定义", live: true, icon: PencilLine } },
  {
    at: 5200,
    item: { id: "test", label: "运行 vitest（16 个用例）", live: true, icon: TerminalSquare },
  },
  { at: 7600, item: { id: "done", label: "全部通过，等待审查", live: false, icon: CircleCheck } },
];

/** 一小时两分半的毫秒偏移，用于演示长耗时定格 */
export const WORK_TICKER_FROZEN_OFFSET_MS = 3600_000 + 2 * 60_000 + 30_000;
