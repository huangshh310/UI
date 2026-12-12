"use client";

/**
 * 示例：TurnCelebration 两种变体总览。
 * 打开页面即播放一次（回合完成于新鲜度窗口内）；
 * 下方对照组呈现静态完成态——也是播放结束后的常驻样貌。
 */
import { TurnCelebration } from "@matt-ui/ui";
import { useState } from "react";
import type { ReactNode } from "react";

const STEPS = [
  { id: "s1", label: "读取上下文" },
  { id: "s2", label: "改写实现" },
  { id: "s3", label: "运行测试" },
  { id: "s4", label: "整理输出" },
];

const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex w-full flex-col gap-3 rounded-xl border border-solid border-border bg-card/70 px-5 py-4 dark:border-white/10 dark:bg-white/[0.03]">
    <span className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">
      {title}
    </span>
    {children}
  </div>
);

export default function TurnCelebrationBasicDemo() {
  // 挂载时刻钉住一次：演示页打开即视为「回合刚完成」，
  // 用惰性初始化保持渲染纯净，重渲染不再取新的当前时间
  const [mountedAt] = useState(() => Date.now());
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4 py-2">
      <Panel title="steps · 播放中（完成于此刻的回合）">
        <TurnCelebration turnId="basic-steps-live" completedAt={mountedAt} steps={STEPS} />
      </Panel>
      <Panel title="steps · 静态完成态（播放结束后的样貌）">
        <TurnCelebration turnId="basic-steps-static" steps={STEPS} />
      </Panel>
      <Panel title="constellation · 播放中">
        <TurnCelebration
          turnId="basic-constellation-live"
          completedAt={mountedAt}
          steps={STEPS}
          variant="constellation"
        />
      </Panel>
      <Panel title="constellation · 静态完成态">
        <TurnCelebration
          turnId="basic-constellation-static"
          steps={STEPS}
          variant="constellation"
        />
      </Panel>
    </div>
  );
}
