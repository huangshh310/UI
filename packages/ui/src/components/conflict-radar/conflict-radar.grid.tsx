"use client";

/**
 * ConflictRadar 的表格：原生 table，表头智能体列（悬停 KPI 卡），文件行首列按钮带入比较区。
 */
import { cn } from "@matt-ui/utils";
import type { RadarAgent, RadarFile } from "./conflict-radar.types.js";
import { RadarCell } from "./conflict-radar.cells.js";
import { AgentKpi, RadarAvatar, RadarLegend } from "./conflict-radar.parts.js";
import { agentCounts, fileState, splitPath } from "./conflict-radar.utils.js";
import { RADAR_FOCUS, radarDotVariants, radarRowVariants } from "./conflict-radar.variants.js";

const AgentHead = ({
  agent,
  files,
  picks,
}: {
  agent: RadarAgent;
  files: RadarFile[];
  picks: Record<string, string>;
}) => {
  const counts = agentCounts(agent, files, picks);
  const status = agent.status ?? "done";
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
        {`, ${status === "running" ? "running" : "done"}`}
        {agent.model ? `, ${agent.model}` : ""}
        {agent.branch ? `, ${agent.branch}` : ""}
        {`, ${counts.files} files, ${counts.conflicts} conflicts, ${counts.kept} kept`}
      </span>
      <AgentKpi agent={agent} counts={counts} status={status} />
    </th>
  );
};

const FileHead = ({
  file,
  state,
  focused,
  onFocus,
}: {
  file: RadarFile;
  state: "conflict" | "settled" | "clean";
  focused: boolean;
  onFocus: (path: string) => void;
}) => {
  const { dir, name } = splitPath(file.path);
  const inner = (
    <>
      <span aria-hidden="true" className={radarDotVariants({ state })} />
      <span className="sr-only">
        {state === "conflict" ? "Conflict: " : state === "settled" ? "Kept: " : ""}
      </span>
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
  onFocus,
}: {
  file: RadarFile;
  index: number;
  agents: RadarAgent[];
  picks: Record<string, string>;
  focused: boolean;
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
      <FileHead file={file} state={state} focused={focused} onFocus={onFocus} />
      {agents.map((agent, i) => (
        <RadarCell
          key={agent.id}
          agent={agent}
          file={file}
          agents={agents}
          picked={picks[file.path]}
          state={state}
          index={i}
        />
      ))}
    </tr>
  );
};

export const ConflictRadarGrid = ({
  agents,
  files,
  picks,
  focusedPath,
  onFocus,
}: {
  agents: RadarAgent[];
  files: RadarFile[];
  picks: Record<string, string>;
  focusedPath: string | null;
  onFocus: (path: string) => void;
}) => (
  <table
    aria-label="Files by agent"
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
          <span className="sr-only">File</span>
          <RadarLegend place="head" />
        </th>
        {agents.map((agent) => (
          <AgentHead key={agent.id} agent={agent} files={files} picks={picks} />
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
          onFocus={onFocus}
        />
      ))}
    </tbody>
  </table>
);
