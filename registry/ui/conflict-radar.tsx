// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ConflictRadar：每个智能体一列、每个文件一行的并行编辑雷达。
 * 重叠编辑标为冲突并连线，点击冲突行在下方比较各智能体的一句话方案（radio group），
 * 全部冲突选定且全部智能体完成后 Merge 才可点击。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import { type CSSProperties, type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const conflictRadarVariants = cva(
  "@container w-full max-w-[560px] min-w-0 rounded-[10px] bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border/60",
);

export const RADAR_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const radarRowVariants = cva("border-t border-border/60 text-left", {
  variants: {
    state: {
      head: "h-8 border-t-0",
      clean: "h-9",
      conflict: "h-9 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
      settled: "h-9 bg-secondary/50",
    },
    alt: { true: "bg-secondary/25", false: "" },
    focused: { true: "bg-conflict/8", false: "" },
  },
  defaultVariants: { state: "clean", alt: false, focused: false },
});

export const radarBarVariants = cva("relative block shrink-0 overflow-hidden", {
  variants: {
    role: {
      edit: "h-2 w-8 rounded-[4px] bg-trail/15 shadow-[inset_0_0_0_0.5px] shadow-trail/40",
      conflict:
        "h-2 w-8 rounded-[4px] bg-conflict/20 shadow-[inset_0_0_0_0.5px] shadow-conflict/60",
      kept: "h-2 w-8 rounded-[4px] bg-kept/15 shadow-[inset_0_0_0_0.5px] shadow-kept/45",
      out: "h-1.5 w-3 rounded-[3px] bg-foreground/8",
      none: "size-1 rounded-full bg-foreground/8",
    },
  },
  defaultVariants: { role: "none" },
});

export const radarDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    state: {
      clean: "bg-foreground/8",
      conflict: "bg-warning",
      settled: "bg-kept",
    },
  },
  defaultVariants: { state: "clean" },
});

export const radarWayVariants = cva(
  "flex min-w-0 cursor-pointer flex-col gap-2 rounded-lg bg-card p-3 text-left shadow-xs ring-1 ring-border/60 transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      dim: { true: "opacity-50 hover:opacity-80", false: "opacity-100" },
    },
    defaultVariants: { dim: false },
  },
);

export const radarTipStateVariants = cva("font-medium text-[11px] leading-[18px]", {
  variants: {
    role: {
      edit: "text-trail",
      conflict: "text-warning",
      kept: "text-success",
      out: "text-muted-foreground",
    },
  },
  defaultVariants: { role: "edit" },
});
/** 智能体运行状态 */
export type RadarAgentStatus = "running" | "done";

/** 一列智能体 */
export interface RadarAgent {
  id: string;
  name: string;
  /** 模型名，悬停卡片中与分支一起显示 */
  model?: string;
  /** 分支名 */
  branch?: string;
  /** 头像内容（图标或字母），缺省取名字首字母 */
  logo?: ReactNode;
  status?: RadarAgentStatus;
}

/** 一个智能体对某文件的一段编辑 */
export interface RadarEdit {
  agentId: string;
  /** 闭区间行号 [from, to] */
  lines: [number, number];
  /** 冲突时供人选择的一句话方案 */
  summary?: string;
  /** 仍在写入：条形扫光、状态显示 Writing… */
  active?: boolean;
}

/** 一行文件 */
export interface RadarFile {
  path: string;
  edits: RadarEdit[];
}

/** 文件行状态：存在重叠编辑为 conflict，选定方案后为 settled */
export type RadarFileState = "conflict" | "settled" | "clean";

export interface ConflictRadarProps extends Omit<ComponentProps<"section">, "title"> {
  agents: RadarAgent[];
  files: RadarFile[];
  /** 顶栏标题，默认 「Parallel work」 */
  title?: string;
  /** 受控的每文件选定方案：path -> agentId；缺省时组件自己记录 */
  resolved?: Record<string, string>;
  /** 选定某个方案时回调 */
  onResolve?: (path: string, agentId: string) => void;
  /** 点击 Merge 时回调；仅当全部冲突已选定且全部智能体 done 时可点 */
  onMerge?: () => void;
}
const RadarMark = () => (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4 shrink-0 text-trail">
    <circle cx="8" cy="8" r="6.4" stroke="currentColor" strokeWidth="1.3" opacity="0.45" />
    <circle cx="8" cy="8" r="3.3" stroke="currentColor" strokeWidth="1.3" opacity="0.7" />
    <path d="M8 8 12.6 3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="11.2" cy="10.6" r="1.3" fill="currentColor" />
  </svg>
);

const ConflictRadarBar = ({
  title,
  unresolved,
  running,
  branches,
  merged,
  ready,
  onMerge,
}: {
  title: string;
  unresolved: number;
  running: number;
  branches: number;
  merged: boolean;
  ready: boolean;
  onMerge: () => void;
}) => (
  <header className="flex h-13 items-center gap-2.5 pr-3 pl-4">
    <RadarMark />
    <span className="min-w-0 flex-1 truncate font-medium text-foreground" title={title}>
      {title}
    </span>
    <button
      type="button"
      disabled={!ready}
      onClick={onMerge}
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast)",
        ready
          ? "cursor-pointer bg-foreground text-background hover:opacity-90"
          : "bg-card text-muted-foreground shadow-xs ring-1 ring-border/60",
        RADAR_FOCUS,
      )}
    >
      {merged && <Check aria-hidden="true" className="size-3" strokeWidth={2.5} />}
      <span>{mergeLabel(unresolved, running, branches, merged)}</span>
    </button>
  </header>
);
type CellRole = "edit" | "conflict" | "kept" | "out" | "none";

const cellRole = (file: RadarFile, agentId: string, picked: string | undefined): CellRole => {
  const edit = file.edits.find((e) => e.agentId === agentId);
  if (!edit) return "none";
  const hit = conflictAgents(file);
  if (!hit.has(agentId)) return "edit";
  if (!picked) return "conflict";
  return picked === agentId ? "kept" : "out";
};

const STATE_WORD: Record<CellRole, string> = {
  edit: "Changed",
  conflict: "Conflict",
  kept: "Kept",
  out: "Left out",
  none: "",
};

const CellTip = ({
  agent,
  edit,
  role,
  file,
  agents,
}: {
  agent: RadarAgent;
  edit: RadarEdit;
  role: CellRole;
  file: RadarFile;
  agents: RadarAgent[];
}) => {
  const others = overlapNames(file, agent.id, agents);
  const state = edit.active && role !== "kept" && role !== "out" ? "Writing…" : STATE_WORD[role];
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 w-max max-w-[240px] -translate-x-1/2 rounded-lg bg-popover px-2.5 py-1.5 opacity-0 shadow-md ring-1 ring-border/60 transition-opacity duration-(--ui-duration-fast) group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none"
    >
      <span className="flex items-center gap-2">
        <b className="text-xs font-semibold text-popover-foreground">{agent.name}</b>
        <span className={radarTipStateVariants({ role: role === "none" ? "edit" : role })}>
          {state}
        </span>
      </span>
      <span className="block text-[11px] leading-4 text-muted-foreground">
        {linesLabel(edit.lines)}
        {others.length > 0 && ` · overlaps ${others.join(", ")}`}
      </span>
    </span>
  );
};

/** 冲突行连接线段：首尾列只画半段，中间列整段，拼成一条横线 */
const LinkSegment = ({
  file,
  agents,
  index,
}: {
  file: RadarFile;
  agents: RadarAgent[];
  index: number;
}) => {
  const hit = conflictAgents(file);
  const idx = agents.map((a, i) => (hit.has(a.id) ? i : -1)).filter((i) => i >= 0);
  const a = idx[0];
  const b = idx[idx.length - 1];
  if (a === undefined || b === undefined || index < a || index > b) return null;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 h-px bg-conflict/60"
      style={{ left: index === a ? "50%" : 0, right: index === b ? "50%" : 0 }}
    />
  );
};

const RadarCell = ({
  agent,
  file,
  agents,
  picked,
  state,
  index,
}: {
  agent: RadarAgent;
  file: RadarFile;
  agents: RadarAgent[];
  picked: string | undefined;
  state: RadarFileState;
  index: number;
}) => {
  const edit = file.edits.find((e) => e.agentId === agent.id);
  const role = cellRole(file, agent.id, picked);
  const others = edit ? overlapNames(file, agent.id, agents) : [];
  return (
    <td className="group relative h-full border-l border-border/60 p-0 text-center align-middle">
      {state === "conflict" && <LinkSegment file={file} agents={agents} index={index} />}
      <span className="relative inline-flex items-center justify-center">
        <span
          className={cn(
            radarBarVariants({ role }),
            edit?.active &&
              role !== "none" &&
              "after:absolute after:inset-y-0 after:w-1/2 after:animate-[cr-sheen_1.6s_var(--ui-ease-in-out)_infinite] after:bg-linear-to-r after:from-transparent after:via-card/80 after:to-transparent motion-reduce:after:animate-none",
          )}
        />
        {edit && <CellTip agent={agent} edit={edit} role={role} file={file} agents={agents} />}
      </span>
      <span className="sr-only">
        {edit
          ? `${agent.name} ${STATE_WORD[role].toLowerCase()} ${linesLabel(edit.lines)}${others.length ? `, overlaps ${others.join(", ")}` : ""}`
          : `${agent.name} no change`}
      </span>
    </td>
  );
};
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

const ConflictRadarGrid = ({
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
const RadarAvatar = ({ agent, className }: { agent: RadarAgent; className?: string }) => (
  <span
    aria-hidden="true"
    className={cn(
      "grid size-[18px] shrink-0 place-items-center overflow-hidden rounded-[5px] bg-card text-[9px] font-medium text-muted-foreground shadow-xs ring-1 ring-border/60",
      className,
    )}
  >
    {agent.logo ?? agent.name.slice(0, 1)}
  </span>
);

const LEGEND = [
  { role: "edit", label: "Changed" },
  { role: "conflict", label: "Conflict" },
  { role: "kept", label: "Kept" },
] as const;

const RadarLegend = ({ place }: { place: "head" | "foot" }) => (
  <span
    aria-hidden="true"
    className={cn(
      "items-center gap-3 text-[11px] leading-4 text-muted-foreground",
      place === "head" ? "flex @max-[440px]:hidden" : "hidden px-4 py-2.5 @max-[440px]:flex",
    )}
  >
    {LEGEND.map((item) => (
      <span key={item.role} className="inline-flex items-center gap-1.5">
        <span className={cn(radarBarVariants({ role: item.role }), "h-1.5 w-3 rounded-[3px]")} />
        {item.label}
      </span>
    ))}
  </span>
);

/** 表头悬停 KPI 卡：状态、模型与分支、Files / Conflicts / Kept 计数 */
const AgentKpi = ({
  agent,
  counts,
  status,
}: {
  agent: RadarAgent;
  counts: { files: number; conflicts: number; kept: number };
  status: RadarAgentStatus;
}) => {
  const stats = [
    { key: "files", value: counts.files, label: counts.files === 1 ? "File" : "Files" },
    {
      key: "conflicts",
      value: counts.conflicts,
      label: counts.conflicts === 1 ? "Conflict" : "Conflicts",
    },
    { key: "kept", value: counts.kept, label: "Kept" },
  ];
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-full left-1/2 z-30 mt-1 grid w-[232px] -translate-x-1/2 gap-0.5 rounded-[10px] bg-popover p-3 pt-2.5 opacity-0 shadow-md ring-1 ring-border/60 transition-opacity duration-(--ui-duration-fast) group-hover:opacity-100 motion-reduce:transition-none"
    >
      <span className="flex items-center gap-1.5">
        <RadarAvatar agent={agent} />
        <b className="min-w-0 flex-1 truncate text-left text-[13px] font-semibold text-popover-foreground">
          {agent.name}
        </b>
        <span className="text-[11px] text-muted-foreground">
          {status === "running" ? "Running" : "Done"}
        </span>
      </span>
      {(agent.model || agent.branch) && (
        <span className="truncate text-left text-xs text-muted-foreground">
          {[agent.model, agent.branch].filter(Boolean).join(" · ")}
        </span>
      )}
      <KpiStats stats={stats} />
    </span>
  );
};

const KpiStats = ({ stats }: { stats: { key: string; value: number; label: string }[] }) => (
  <span className="mt-1 flex items-center gap-4">
    {stats.map((s) => (
      <span key={s.key} className={cn("flex items-baseline gap-1", s.value === 0 && "opacity-45")}>
        <b className="text-[13px] font-semibold text-popover-foreground tabular-nums">{s.value}</b>
        <span className="text-[11px] text-muted-foreground">{s.label}</span>
      </span>
    ))}
  </span>
);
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

const ConflictRadarPick = ({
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
const useConflictRadar = ({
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
const overlaps = (a: RadarEdit, b: RadarEdit): boolean =>
  a.agentId !== b.agentId && a.lines[0] <= b.lines[1] && b.lines[0] <= a.lines[1];

/** 与该文件上其他编辑重叠的 agentId 集合 */
const conflictAgents = (file: RadarFile): Set<string> => {
  const hit = new Set<string>();
  for (const a of file.edits) {
    for (const b of file.edits) {
      if (overlaps(a, b)) {
        hit.add(a.agentId);
        hit.add(b.agentId);
      }
    }
  }
  return hit;
};

const fileState = (file: RadarFile, resolved: Record<string, string>): RadarFileState => {
  if (conflictAgents(file).size === 0) return "clean";
  return resolved[file.path] ? "settled" : "conflict";
};

/** 与指定智能体编辑重叠的其他智能体名字 */
const overlapNames = (file: RadarFile, agentId: string, agents: RadarAgent[]): string[] => {
  const mine = file.edits.filter((e) => e.agentId === agentId);
  const names = new Set<string>();
  for (const edit of file.edits) {
    if (edit.agentId === agentId) continue;
    if (mine.some((m) => overlaps(m, edit))) {
      names.add(agents.find((a) => a.id === edit.agentId)?.name ?? edit.agentId);
    }
  }
  return [...names];
};

const linesLabel = ([from, to]: [number, number]): string =>
  from === to ? `Line ${from}` : `lines ${from}–${to}`;

/** 冲突行所有重叠编辑的并集区间，用于 pick 头部的 where */
const conflictSpan = (file: RadarFile): [number, number] => {
  const hit = conflictAgents(file);
  const ranges = file.edits.filter((e) => hit.has(e.agentId));
  return [Math.min(...ranges.map((e) => e.lines[0])), Math.max(...ranges.map((e) => e.lines[1]))];
};

const splitPath = (path: string): { dir: string; name: string } => {
  const idx = path.lastIndexOf("/");
  return idx < 0
    ? { dir: "", name: path }
    : { dir: path.slice(0, idx + 1), name: path.slice(idx + 1) };
};

interface AgentCounts {
  files: number;
  conflicts: number;
  kept: number;
}

const agentCounts = (
  agent: RadarAgent,
  files: RadarFile[],
  resolved: Record<string, string>,
): AgentCounts => {
  let filesTouched = 0;
  let conflicts = 0;
  let kept = 0;
  for (const file of files) {
    const mine = file.edits.some((e) => e.agentId === agent.id);
    if (!mine) continue;
    filesTouched += 1;
    if (conflictAgents(file).has(agent.id)) conflicts += 1;
    if (resolved[file.path] === agent.id) kept += 1;
  }
  return { files: filesTouched, conflicts, kept };
};

const mergeLabel = (
  unresolved: number,
  running: number,
  branches: number,
  merged: boolean,
): string => {
  if (merged) return "Merged";
  if (unresolved > 0) return `${unresolved} conflict${unresolved > 1 ? "s" : ""} to settle`;
  if (running > 0) return `Waiting for ${running} agent${running > 1 ? "s" : ""}`;
  return `Merge ${branches} branches`;
};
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
