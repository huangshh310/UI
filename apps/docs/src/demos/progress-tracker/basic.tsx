"use client";

/**
 * 示例：ProgressTracker 展示五步上手清单并自动播放。
 * 对勾逐个描边画出、进度条步进；全部完成后进度条变绿并出现庆祝徽章，点击任意行可手动切换。
 */
import { ProgressTracker } from "@matt-ui/ui";
import type { ProgressTrackerStep } from "@matt-ui/ui";

const STEPS: ProgressTrackerStep[] = [
  { id: "tools", label: "连接你的工具", hint: "2 min", done: true },
  { id: "notify", label: "开启通知", hint: "1 min", done: true },
  { id: "blockers", label: "查看本周阻塞项", hint: "3 min" },
  { id: "priorities", label: "让智能体总结优先级", hint: "2 min" },
  { id: "project", label: "创建第一个项目", hint: "4 min" },
];

export default function ProgressTrackerBasicDemo() {
  return (
    <ProgressTracker
      className="max-w-md"
      title="快速上手"
      steps={STEPS}
      autoPlay
      intervalMs={1400}
    />
  );
}
