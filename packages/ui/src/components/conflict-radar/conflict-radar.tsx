"use client";

/**
 * ConflictRadar：每个智能体一列、每个文件一行的并行编辑雷达。
 * 重叠编辑标为冲突并连线，点击冲突行在下方比较各智能体的一句话方案（radio group），
 * 全部冲突选定且全部智能体完成后 Merge 才可点击。
 */
import { cn } from "@matt-ui/utils";
import type { CSSProperties } from "react";
import { ConflictRadarBar } from "./conflict-radar.bar.js";
import { ConflictRadarGrid } from "./conflict-radar.grid.js";
import { RadarLegend } from "./conflict-radar.parts.js";
import { ConflictRadarPick } from "./conflict-radar.pick.js";
import { useConflictRadar } from "./conflict-radar.state.js";
import type { ConflictRadarProps } from "./conflict-radar.types.js";
import { conflictRadarVariants } from "./conflict-radar.variants.js";

export const ConflictRadar = ({
  agents,
  files,
  title = "Parallel work",
  resolved,
  onResolve,
  onMerge,
  className,
  ...sectionProps
}: ConflictRadarProps) => {
  const radar = useConflictRadar({ agents, files, resolved, onResolve, onMerge });

  return (
    <section
      {...sectionProps}
      data-slot="conflict-radar"
      className={cn(conflictRadarVariants(), className)}
      style={{ "--cr-n": agents.length, ...sectionProps.style } as CSSProperties}
    >
      <style>{`@keyframes cr-sheen{from{transform:translateX(-100%)}to{transform:translateX(200%)}}`}</style>
      <ConflictRadarBar
        title={title}
        unresolved={radar.unresolved}
        running={radar.running}
        branches={agents.length}
        merged={radar.merged}
        ready={radar.ready}
        onMerge={radar.merge}
      />
      <ConflictRadarGrid
        agents={agents}
        files={files}
        picks={radar.picks}
        focusedPath={radar.focusFile?.path ?? null}
        onFocus={radar.setFocused}
      />
      <RadarLegend place="foot" />
      {!radar.merged && (
        <ConflictRadarPick
          file={radar.focusFile}
          agents={agents}
          picks={radar.picks}
          watching={radar.running || agents.length}
          onResolve={radar.resolve}
        />
      )}
    </section>
  );
};
