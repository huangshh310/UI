"use client";

/**
 * FanoutGrid：把一次大任务分发给多个 worker 的实时网格。
 * 每个任务是一格：按状态着色，支持筛选、重试、成本与剩余时间汇总，
 * 键盘或鼠标悬停查看详情，进度按 10% 步进礼貌播报。
 */
import { cn } from "@matt-ui/utils";
import { useId, useState } from "react";
import { useFanoutAnnouncement, useFanoutInteraction } from "./fan-out-grid.hooks.js";
import { fanoutDollars, fanoutSummarize } from "./fan-out-grid.model.js";
import type { FanoutGridProps, FanoutTaskStatus } from "./fan-out-grid.types.js";
import { fanoutGridRoot } from "./fan-out-grid.variants.js";
import { FanoutGridView } from "./fan-out-grid.view.js";

export function FanoutGrid(props: FanoutGridProps) {
  const {
    tasks,
    job,
    workers,
    now = 0,
    onRetry,
    onSelect,
    formatCost = fanoutDollars,
    title = "Fan-out",
    icon,
    className,
    ...rootProps
  } = props;
  const tipId = `${useId()}-tip`;
  const summary = fanoutSummarize(tasks, workers, now);
  const failedIds = tasks.filter((task) => task.status === "failed").map((task) => task.id);
  const interaction = useFanoutInteraction(tasks, onSelect);
  const announcement = useFanoutAnnouncement(tasks, summary.done, summary.failed);
  const [filter, setFilter] = useState<FanoutTaskStatus | null>(null);
  const onToggleFilter = (status: FanoutTaskStatus) =>
    setFilter((current) => (current === status ? null : status));
  return (
    <FanoutGridView
      className={cn(fanoutGridRoot, className)}
      rootProps={rootProps}
      announcement={announcement}
      bar={{ title, job, icon, summary, formatCost }}
      panel={{
        tasks,
        failedIds,
        summary,
        ...interaction,
        filter,
        tipId,
        now,
        formatCost,
        onToggleFilter,
        onRetry,
      }}
    />
  );
}
