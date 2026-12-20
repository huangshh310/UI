"use client";

/**
 * ConflictRadar 的交互状态：受控/非受控 resolved 与 focusedPath，合并按钮仅在就绪时回调外部。
 */
import { useMemo, useState } from "react";
import type { RadarAgent, RadarFile } from "./conflict-radar.types.js";
import { conflictAgents, fileState } from "./conflict-radar.utils.js";

export interface UseConflictRadarOptions {
  agents: RadarAgent[];
  files: RadarFile[];
  resolved?: Record<string, string>;
  defaultResolved?: Record<string, string>;
  onResolvedChange?: (resolved: Record<string, string>) => void;
  onResolve?: (path: string, agentId: string) => void;
  focusedPath?: string | null;
  defaultFocusedPath?: string | null;
  onFocusedPathChange?: (path: string | null) => void;
  merged: boolean;
  settled: boolean;
  onMerge?: (resolved: Record<string, string>) => void;
}

const pickFocusFile = (
  files: RadarFile[],
  conflicts: RadarFile[],
  picks: Record<string, string>,
  activeFocus: string | null,
) =>
  files.find((f) => f.path === activeFocus && fileState(f, picks) !== "clean") ??
  conflicts.find((f) => !picks[f.path]) ??
  conflicts[conflicts.length - 1] ??
  null;

export const useConflictRadar = (options: UseConflictRadarOptions) => {
  const [internalPicks, setInternalPicks] = useState<Record<string, string>>(
    () => options.defaultResolved ?? {},
  );
  const [internalFocus, setInternalFocus] = useState<string | null>(
    options.defaultFocusedPath ?? null,
  );
  const picks = options.resolved ?? internalPicks;
  const activeFocus = options.focusedPath !== undefined ? options.focusedPath : internalFocus;

  const conflicts = useMemo(
    () => options.files.filter((f) => conflictAgents(f).size > 0),
    [options.files],
  );
  const unresolved = conflicts.filter((f) => !picks[f.path]).length;
  const running = options.agents.filter((a) => a.status === "running").length;
  const ready =
    options.settled &&
    options.agents.length > 0 &&
    unresolved === 0 &&
    running === 0 &&
    !options.merged;

  const setFocused = (path: string | null) => {
    if (options.focusedPath === undefined) setInternalFocus(path);
    options.onFocusedPathChange?.(path);
  };

  const resolve = (path: string, agentId: string) => {
    const next = { ...picks, [path]: agentId };
    if (options.resolved === undefined) setInternalPicks(next);
    setFocused(path);
    options.onResolvedChange?.(next);
    options.onResolve?.(path, agentId);
  };

  const merge = options.onMerge ? () => ready && options.onMerge?.(picks) : undefined;
  const focusFile = pickFocusFile(options.files, conflicts, picks, activeFocus);

  return {
    picks,
    conflicts,
    unresolved,
    running,
    ready,
    merged: options.merged,
    focusFile,
    setFocused,
    resolve,
    merge,
  };
};
