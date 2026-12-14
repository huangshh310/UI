"use client";

/**
 * ConflictRadar 的选择状态：受控/非受控 resolved、当前聚焦的冲突行、合并完成标记。
 */
import { useMemo, useState } from "react";
import type { RadarAgent, RadarFile } from "./conflict-radar.types.js";
import { conflictAgents, fileState } from "./conflict-radar.utils.js";

export const useConflictRadar = ({
  agents,
  files,
  resolved,
  onResolve,
  onMerge,
}: {
  agents: RadarAgent[];
  files: RadarFile[];
  resolved?: Record<string, string>;
  onResolve?: (path: string, agentId: string) => void;
  onMerge?: () => void;
}) => {
  const [internal, setInternal] = useState<Record<string, string>>({});
  const [focused, setFocused] = useState<string | null>(null);
  const [merged, setMerged] = useState(false);
  const picks = resolved ?? internal;

  const conflicts = useMemo(() => files.filter((f) => conflictAgents(f).size > 0), [files]);
  const unresolved = conflicts.filter((f) => !picks[f.path]).length;
  const running = agents.filter((a) => a.status === "running").length;
  const ready = unresolved === 0 && running === 0 && !merged;

  const focusFile =
    files.find((f) => f.path === focused && fileState(f, picks) !== "clean") ??
    conflicts.find((f) => !picks[f.path]) ??
    conflicts[conflicts.length - 1] ??
    null;

  const resolve = (path: string, agentId: string) => {
    if (resolved === undefined) setInternal((prev) => ({ ...prev, [path]: agentId }));
    setFocused(path);
    onResolve?.(path, agentId);
  };

  const merge = () => {
    if (!ready) return;
    setMerged(true);
    onMerge?.();
  };

  return {
    picks,
    conflicts,
    unresolved,
    running,
    ready,
    merged,
    focusFile,
    setFocused,
    resolve,
    merge,
  };
};
