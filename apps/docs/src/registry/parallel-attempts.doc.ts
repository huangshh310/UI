import { ParallelAttemptsBasicDemo } from "@/demos/parallel-attempts/basic";
import { ParallelAttemptsClassicDemo } from "@/demos/parallel-attempts/classic";
import type { ComponentDoc } from "./registry.types";

export const PARALLEL_ATTEMPTS_DOC: ComponentDoc = {
  slug: "parallel-attempts",
  name: "Parallel Attempts",
  category: "ai",
  registryName: "parallel-attempts",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "多路并行尝试与评分优胜面板：同一任务并行运行多个模型或方案，实时呈现蓝/绿/红流光进度条与费用统计，完成后自动高亮最高分方案并支持人工切换采用。",
  usage: `import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import { ParallelAttempts, type ParallelAttempt } from "@/components/ui/parallel-attempts";

const attempts: ParallelAttempt[] = [
  { id: "opus", name: "Claude Opus 5.5", approach: "指数退避重试", icon: <Claude.Color size={14} />, status: "done", progress: 1, score: 78, note: "20/20 次运行通过 · 单次增加 1.4s", took: "2m 36s", cost: 0.31 },
  { id: "gpt", name: "GPT-5.5", approach: "隔离支付接口夹具", icon: <OpenAI size={14} />, status: "done", progress: 1, score: 94, note: "20/20 次运行通过 · 提速 30%", took: "2m 06s", cost: 0.27 },
  { id: "gemini", name: "Gemini 3 Flash", approach: "等待网络空闲", icon: <Gemini.Color size={14} />, status: "failed", progress: 0.62, note: "20 次运行中失败 3 次", took: "1m 44s", cost: 0.18 },
];

export function Demo() {
  return <ParallelAttempts task="修复不稳定的结账测试" attempts={attempts} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与重放竞速",
      description:
        "默认 Clean 悬浮卡片风格，支持实时流光进度推进、自动选中最高分最优方案，以及悬停/键盘切换采用其他已完成方案。",
      file: "parallel-attempts/basic.tsx",
      Demo: ParallelAttemptsBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与运行中态",
      description:
        '使用 surface="classic" 浅灰外托盘与胶囊圆角徽标，同时展示运行中蓝条流光扫描与尾缘脉冲效果。',
      file: "parallel-attempts/classic.tsx",
      Demo: ParallelAttemptsClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "attempts",
      type: "readonly ParallelAttempt[]",
      defaultValue: "必填",
      description:
        "并行尝试列表，包含 id、name、approach、model、icon、status（running | done | failed）、progress（0~1）、step、score、note、took 与 cost。",
    },
    {
      name: "task / title",
      type: "string / string",
      defaultValue: "无 / `Best of ${attempts.length}`",
      description: "显示在头部的任务摘要与面板标题。",
    },
    {
      name: "picked / defaultPicked / onPick",
      type: "string | null / string | null / (attempt) => void",
      defaultValue: "最高分已完成项 / null / 无",
      description:
        "受控或非受控当前采用方案 ID 及切换回调；未传 picked 时自动采用最高分已完成方案。",
    },
    {
      name: "formatCost / surface",
      type: '(amount: number) => string / "clean" | "classic"',
      defaultValue: '`$${amount.toFixed(2)}` / "clean"',
      description: "费用格式化函数与 Clean / Classic 视觉预设。",
    },
  ],
  accessibility: [
    '列表容器声明 role="radiogroup" 并通过 aria-labelledby 关联标题；每条已完成方案渲染带模型名与得分描述的 role="radio" 按钮。',
    "支持 Tab 聚焦、Enter/Space 确认及方向键在已完成方案间移动焦点并切换采用。",
    '进度条标记 aria-hidden="true" 仅作视觉呈现，具体进度百分比、状态与结果均由可读文本承载；所有动画遵循 prefers-reduced-motion。',
  ],
};
