"use client";

/**
 * DiffTimeline：用叠加面积曲线与逐文件差异条展示一次智能体运行的编辑轨迹。
 * 新增/删除曲线与净值虚线共用来自全部编辑的固定比例尺；悬停图表或文件行查看差异与基线标记，
 * 键盘方向键/Home/End/Esc 浏览编辑，live 模式播报当前文件并点亮端点与像素标记。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { DiffTimelineChart } from "./diff-timeline.chart.js";
import { prepareDiffTimeline } from "./diff-timeline.model.js";
import { DiffTimelineFooter, DiffTimelineHeader } from "./diff-timeline.parts.js";
import { DiffTimelineFiles } from "./diff-timeline.rows.js";
import { useDiffTimelineInteraction } from "./diff-timeline.state.js";
import type { DiffTimelineProps } from "./diff-timeline.types.js";
import { DIFF_TIMELINE_MOTION, diffTimelineVariants } from "./diff-timeline.variants.js";

export const DiffTimeline = ({
  agent,
  context,
  edits,
  elapsed,
  live = false,
  duration,
  maxRows = 7,
  openEdit,
  defaultOpenEdit,
  onOpenEditChange,
  className,
  ...props
}: DiffTimelineProps) => {
  const timeline = useMemo(
    () => prepareDiffTimeline(edits, elapsed, duration),
    [edits, elapsed, duration],
  );
  const rowLimit = Number.isFinite(maxRows) ? Math.min(50, Math.max(1, Math.floor(maxRows))) : 7;
  const interaction = useDiffTimelineInteraction({
    timeline,
    live,
    openEdit,
    defaultOpenEdit,
    onOpenEditChange,
  });
  return (
    <section data-slot="diff-timeline" className={cn(diffTimelineVariants(), className)} {...props}>
      <style>{DIFF_TIMELINE_MOTION}</style>
      <DiffTimelineHeader agent={agent} context={context} timeline={timeline} live={live} />
      <DiffTimelineChart
        timeline={timeline}
        live={live}
        agentName={agent.name}
        interaction={interaction}
      />
      <DiffTimelineFiles
        timeline={timeline}
        maxRows={rowLimit}
        activeFile={interaction.activeFile}
        onHoverFile={interaction.setHoveredFile}
      />
      <DiffTimelineFooter net={timeline.totals.net} />
    </section>
  );
};
