"use client";

/**
 * ConflictRadar 的方案选择区：polite live region，冲突时给出各智能体的一句话方案（原生 radio group），
 * 选定后显示 Kept 徽章并淡化落选方案；没有冲突时显示观察中的空态。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import { RadarAvatar } from "./conflict-radar.parts.js";
import type {
  ConflictRadarLabels,
  RadarAgent,
  RadarEdit,
  RadarFile,
} from "./conflict-radar.types.js";
import { conflictSpan, fileState, splitPath } from "./conflict-radar.utils.js";
import { radarWayVariants } from "./conflict-radar.variants.js";

const Way = ({
  agent,
  edit,
  path,
  checked,
  settled,
  labels,
  onPick,
}: {
  agent: RadarAgent;
  edit: RadarEdit;
  path: string;
  checked: boolean;
  settled: boolean;
  labels: ConflictRadarLabels;
  onPick: () => void;
}) => {
  const summary = edit.summary ?? labels.lines(edit.lines[0], edit.lines[1]);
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
            {labels.cellKept}
          </span>
        )}
      </span>
      <span className="text-xs leading-[18px] text-muted-foreground" title={summary}>
        {summary}
      </span>
    </label>
  );
};

const PickHead = ({
  file,
  settled,
  labels,
}: {
  file: RadarFile;
  settled: boolean;
  labels: ConflictRadarLabels;
}) => {
  const { name } = splitPath(file.path);
  const [from, to] = conflictSpan(file);
  const span = labels.lines(from, to);
  return (
    <div className="flex items-baseline gap-2 px-4 pt-3.5 pb-2">
      <span className="font-medium text-foreground">
        {settled ? labels.pickSettled : labels.pickPrompt}
      </span>
      <span
        className="min-w-0 truncate text-xs text-muted-foreground"
        title={`${file.path} · ${span}`}
      >
        {`${name} · ${span}`}
      </span>
    </div>
  );
};

interface ConflictRadarPickProps {
  file: RadarFile | null;
  agents: RadarAgent[];
  picks: Record<string, string>;
  watching: number;
  labels: ConflictRadarLabels;
  onResolve: (path: string, agentId: string) => void;
}

export const ConflictRadarPick = ({
  file,
  agents,
  picks,
  watching,
  labels,
  onResolve,
}: ConflictRadarPickProps) => {
  if (!file) {
    return (
      <p
        data-slot="conflict-radar-watching"
        className="m-0 border-t border-border/60 px-4 py-10 text-center text-xs text-muted-foreground"
      >
        {labels.watching(watching)}
      </p>
    );
  }
  const settled = fileState(file, picks) === "settled";
  const picked = picks[file.path];
  const ways = file.edits
    .map((edit) => ({ edit, agent: agents.find((a) => a.id === edit.agentId) }))
    .filter((w): w is { edit: RadarEdit; agent: RadarAgent } => Boolean(w.agent));

  return (
    <div data-slot="conflict-radar-pick" aria-live="polite" className="border-t border-border/60">
      <PickHead file={file} settled={settled} labels={labels} />
      <div
        role="radiogroup"
        aria-label={labels.pickWaysLabel(file.path)}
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
            labels={labels}
            onPick={() => onResolve(file.path, agent.id)}
          />
        ))}
      </div>
    </div>
  );
};
