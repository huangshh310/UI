"use client";

/**
 * ConflictRadar 的方案选择区：polite live region，冲突时给出各智能体的一句话方案（原生 radio group），
 * 选定后显示 Kept 徽章并淡化落选方案；没有冲突时显示观察中的空态。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import type { RadarAgent, RadarEdit, RadarFile } from "./conflict-radar.types.js";
import { RadarAvatar } from "./conflict-radar.parts.js";
import { conflictSpan, fileState, linesLabel, splitPath } from "./conflict-radar.utils.js";
import { radarWayVariants } from "./conflict-radar.variants.js";

const Way = ({
  agent,
  edit,
  path,
  checked,
  settled,
  onPick,
}: {
  agent: RadarAgent;
  edit: RadarEdit;
  path: string;
  checked: boolean;
  settled: boolean;
  onPick: () => void;
}) => {
  const summary = edit.summary ?? linesLabel(edit.lines);
  return (
    <label
      className={cn(
        radarWayVariants({ dim: settled && !checked }),
        "focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-ring",
      )}
    >
      <input
        type="radio"
        name={`conflict-radar-${path}`}
        checked={checked}
        onChange={onPick}
        className="sr-only"
      />
      <span className="flex min-w-0 items-center gap-1.5">
        <RadarAvatar agent={agent} />
        <span className="min-w-0 flex-1 truncate font-medium text-foreground" title={agent.name}>
          {agent.name}
        </span>
        {settled && checked && (
          <span className="inline-flex h-[18px] shrink-0 items-center gap-1 rounded-[4px] bg-success/12 px-1.5 text-[11px] font-medium text-success">
            <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
            Kept
          </span>
        )}
      </span>
      <span className="text-xs leading-[18px] text-muted-foreground" title={summary}>
        {summary}
      </span>
    </label>
  );
};

const PickHead = ({ file, settled }: { file: RadarFile; settled: boolean }) => {
  const { name } = splitPath(file.path);
  const span = linesLabel(conflictSpan(file));
  return (
    <div className="flex items-baseline gap-2 px-4 pt-3.5 pb-2">
      <span className="font-medium text-foreground">{settled ? "Settled" : "Pick a way"}</span>
      <span
        className="min-w-0 truncate text-xs text-muted-foreground"
        title={`${file.path} · ${span}`}
      >
        {`${name} · ${span}`}
      </span>
    </div>
  );
};

export const ConflictRadarPick = ({
  file,
  agents,
  picks,
  watching,
  onResolve,
}: {
  file: RadarFile | null;
  agents: RadarAgent[];
  picks: Record<string, string>;
  watching: number;
  onResolve: (path: string, agentId: string) => void;
}) => {
  if (!file) {
    return (
      <p className="m-0 border-t border-border/60 px-4 py-10 text-center text-xs text-muted-foreground">
        Watching {watching} agent{watching === 1 ? "" : "s"} for overlaps
      </p>
    );
  }
  const settled = fileState(file, picks) === "settled";
  const picked = picks[file.path];
  const ways = file.edits
    .map((edit) => ({ edit, agent: agents.find((a) => a.id === edit.agentId) }))
    .filter((w): w is { edit: RadarEdit; agent: RadarAgent } => Boolean(w.agent));

  return (
    <div aria-live="polite" className="border-t border-border/60">
      <PickHead file={file} settled={settled} />
      <div
        role="radiogroup"
        aria-label={`Ways to settle ${file.path}`}
        className="grid grid-cols-[repeat(var(--cr-ways),minmax(0,1fr))] gap-2 px-3 pt-0.5 pb-3 @max-[440px]:grid-cols-1"
        style={{ "--cr-ways": Math.min(ways.length, 3) } as CSSProperties}
      >
        {ways.map(({ edit, agent }) => (
          <Way
            key={agent.id}
            agent={agent}
            edit={edit}
            path={file.path}
            checked={picked === agent.id}
            settled={settled}
            onPick={() => onResolve(file.path, agent.id)}
          />
        ))}
      </div>
    </div>
  );
};
