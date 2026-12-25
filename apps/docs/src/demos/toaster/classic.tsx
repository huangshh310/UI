"use client";

import { Toaster, toast } from "@matt-ui/motion";
import { useState } from "react";
import { CLASSIC_INITIAL_TOASTS } from "./data";

const ACTION_BTN = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground shadow-2xs",
  "transition-colors duration-(--ui-duration-fast) hover:bg-accent",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

const STAGES = [
  {
    type: "loading" as const,
    title: "正在编译容器镜像…",
    description: "批次 #204 · 预计耗时 18 秒",
  },
  {
    type: "info" as const,
    title: "正在灰度切换流量",
    description: "对象存储网关已切入 50% 节点",
  },
  {
    type: "success" as const,
    title: "生产发布已完成",
    description: "全部节点健康检查通过",
  },
];

function triggerClassicNotice() {
  toast.info("检测到新配置变更", {
    description: "审计日志已同步至云端文档库",
    toaster: "classic",
    action: {
      label: "忽略",
      onClick: () => {},
    },
  });
}

export default function ToasterClassicDemo() {
  const [stageIndex, setStageIndex] = useState(0);

  const handleAdvance = () => {
    const stage = STAGES[stageIndex % STAGES.length];
    if (!stage) return;
    toast(stage.title, {
      id: "classic-deploy",
      type: stage.type,
      description: stage.description,
      toaster: "classic",
      duration: 12000,
    });
    setStageIndex((prev) => prev + 1);
  };

  return (
    <div className="mx-auto flex min-h-[360px] w-full max-w-[400px] flex-col items-center gap-4 pt-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" className={ACTION_BTN} onClick={handleAdvance}>
          原位更新发布状态
        </button>
        <button type="button" className={ACTION_BTN} onClick={triggerClassicNotice}>
          推送 Classic 通知
        </button>
      </div>
      <div className="relative h-[260px] w-full">
        <Toaster
          id="classic"
          inline
          expand
          surface="classic"
          position="top-center"
          hotkey={null}
          defaultToasts={CLASSIC_INITIAL_TOASTS}
        />
      </div>
    </div>
  );
}
