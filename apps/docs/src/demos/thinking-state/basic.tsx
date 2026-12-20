"use client";

import { ThinkingState, type ThinkingStep } from "@matt-ui/motion";

const STEPS: readonly ThinkingStep[] = [
  {
    id: "s1",
    label: "解析问题并确定检索关键词",
    sources: [
      {
        label: "架构指南",
        domain: "docs.example.com",
        href: "https://example.com/arch",
        badge: "规范",
      },
      { label: "变更日志", domain: "changelog.example.com", href: "https://example.com/log" },
    ],
  },
  {
    id: "s2",
    label: "交叉核验生产配置与性能基线",
    sources: [
      { label: "SLA 基线报告", domain: "ops.example.com", href: "https://example.com/sla" },
    ],
    moreSources: [
      {
        label: "缓存命中率监控",
        domain: "metrics.example.com",
        href: "https://example.com/metrics",
      },
    ],
  },
  {
    id: "s3",
    label: "综合多源证据并生成可执行建议",
  },
];

export function ThinkingStateBasic() {
  return (
    <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-3">
      <div className="self-end rounded-2xl rounded-br-md bg-muted/85 px-3.5 py-2 text-xs leading-5 text-foreground">
        核查多活架构下最近一次网关延迟抖动的根因与修复建议。
      </div>
      <ThinkingState collapseOnDone={false} doneLabel="推理完成" loop stepMs={1200} steps={STEPS} />
    </div>
  );
}
