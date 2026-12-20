"use client";

/**
 * ConflictRadar 的表格：原生 table，表头智能体列（悬停 KPI 卡），文件行首列按钮带入比较区。
 */
import { cn } from "@matt-ui/utils";
import { RadarCell } from "./conflict-radar.cells.js";
import { AgentKpi, RadarAvatar, RadarLegend } from "./conflict-radar.parts.js";
import type { ConflictRadarLabels, RadarAgent, RadarFile } from "./conflict-radar.types.js";
import { agentCounts, fileState, splitPath } from "./conflict-radar.utils.js";
import { RADAR_FOCUS, radarDotVariants, radarRowVariants } from "./conflict-radar.variants.js";

const AgentHead = ({
  agent,
  files,
  picks,
  labels,
}: {
  agent: RadarAgent;
  files: RadarFile[];
  picks: Record<string, string>;
  labels: ConflictRadarLabels;
}) => {
  const counts = agentCounts(agent, files, picks);
  const status = agent.status ?? "done";
  const statusText = status === "running" ? labels.agentRunning : labels.agentDone;
  return (
    <th scope="col" className="group relative h-full min-w-0 px-3 font-normal @max-[440px]:px-0">
      <span className="flex h-full min-w-0 items-center justify-center gap-1.5">
        <RadarAvatar agent={agent} />
        <span
          className="truncate text-xs text-muted-foreground @max-[440px]:hidden"
          title={agent.name}
        >
          {agent.name}
        </span>
      </span>
      <span className="sr-only">
        {`, ${statusText}`}
        {agent.model ? `, ${agent.model}` : ""}
        {agent.branch ? `, ${agent.branch}` : ""}
        {`, ${counts.files} ${labels.statFile(counts.files)}, ${counts.conflicts} ${labels.statConflict(counts.conflicts)}, ${counts.kept} ${labels.statKept}`}
      </span>
      <AgentKpi agent={agent} counts={counts} status={status} labels={labels} />
    </th>
  );
};

interface FileHeadProps {
  file: RadarFile;
  state: "conflict" | "settled" | "clean";
  focused: boolean;
  labels: ConflictRadarLabels;
  onFocus: (path: string) => void;
}

const rowPrefix = (state: FileHeadProps["state"], labels: ConflictRadarLabels) =>
  state === "conflict" ? labels.rowConflictPrefix : state === "settled" ? labels.rowKeptPrefix : "";

const FileHead = ({ file, state, focused, labels, onFocus }: FileHeadProps) => {
  const { dir, name } = splitPath(file.path);
  const inner = (
    <>
      <span aria-hidden="true" className={radarDotVariants({ state })} />
      <span className="sr-only">{rowPrefix(state, labels)}</span>
      <span className="min-w-0 truncate" title={file.path}>
        <span className="text-muted-foreground @max-[440px]:hidden">{dir}</span>
        <span className={cn("text-foreground/90", state === "conflict" && "font-medium")}>
          {name}
        </span>
      </span>
    </>
  );
  return (
    <th scope="row" className="h-full min-w-0 pr-2 pl-4 font-normal">
      {state === "clean" ? (
        <span className="flex min-w-0 items-center gap-2.5">{inner}</span>
      ) : (
        <button
          type="button"
          aria-pressed={focused}
          onClick={() => onFocus(file.path)}
          onFocus={() => onFocus(file.path)}
          className={cn(
            "flex w-full min-w-0 items-center gap-2.5 rounded-md text-left",
            RADAR_FOCUS,
          )}
        >
          {inner}
        </button>
      )}
    </th>
  );
};

const FileRow = ({
  file,
  index,
  agents,
  picks,
  focused,
  labels,
  onFocus,
}: {
  file: RadarFile;
  index: number;
  agents: RadarAgent[];
  picks: Record<string, string>;
  focused: boolean;
  labels: ConflictRadarLabels;
  onFocus: (path: string) => void;
}) => {
  const state = fileState(file, picks);
  return (
    <tr
      className={radarRowVariants({
        state,
        alt: index % 2 === 1,
        focused: focused && state === "conflict",
      })}
    >
      <FileHead file={file} state={state} focused={focused} labels={labels} onFocus={onFocus} />
      {agents.map((agent, i) => (
        <RadarCell
          key={agent.id}
          agent={agent}
          file={file}
          agents={agents}
          picked={picks[file.path]}
          state={state}
          index={i}
          labels={labels}
        />
      ))}
    </tr>
  );
};

interface ConflictRadarGridProps {
  agents: RadarAgent[];
  files: RadarFile[];
  picks: Record<string, string>;
  focusedPath: string | null;
  labels: ConflictRadarLabels;
  onFocus: (path: string) => void;
}

export const ConflictRadarGrid = ({
  agents,
  files,
  picks,
  focusedPath,
  labels,
  onFocus,
}: ConflictRadarGridProps) => (
  <table
    data-slot="conflict-radar-grid"
    aria-label={labels.table}
    className="w-full table-fixed border-collapse [--cr-col:104px] @max-[440px]:[--cr-col:44px]"
  >
    <colgroup>
      <col />
      {agents.map((agent) => (
        <col key={agent.id} style={{ width: "var(--cr-col)" }} />
      ))}
    </colgroup>
    <thead>
      <tr className={radarRowVariants({ state: "head" })}>
        <th scope="col" className="h-full min-w-0 pl-4 text-left font-normal">
          <span className="sr-only">{labels.fileHeader}</span>
          <RadarLegend place="head" labels={labels} />
        </th>
        {agents.map((agent) => (
          <AgentHead key={agent.id} agent={agent} files={files} picks={picks} labels={labels} />
        ))}
      </tr>
    </thead>
    <tbody>
      {files.map((file, index) => (
        <FileRow
          key={file.path}
          file={file}
          index={index}
          agents={agents}
          picks={picks}
          focused={focusedPath === file.path}
          labels={labels}
          onFocus={onFocus}
        />
      ))}
    </tbody>
  </table>
);
