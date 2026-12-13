// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ContextMenu } from "@base-ui/react/context-menu";
import { Dialog } from "@base-ui/react/dialog";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  FolderOpen,
  Info,
  LayoutGrid,
  List,
  Pause,
  Play,
  RotateCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { motion, useMotionValue } from "motion/react";
import {
  Fragment,
  type ComponentProps,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export const agentFinderVariants =
  "@container/finder isolate box-border w-full min-w-0 overflow-hidden rounded-2xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-md ring-1 ring-border [&_*]:box-border";
export const finderFocus =
  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
export const finderButton =
  "inline-flex h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 font-sans text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-40 [&_svg]:size-4";
export const finderColumns =
  "grid grid-cols-[minmax(0,1fr)_64px] items-center @min-[340px]/files:grid-cols-[minmax(0,1fr)_72px_72px] @min-[496px]/files:grid-cols-[minmax(0,1fr)_80px_124px_72px]";
export const finderSelection =
  "[--finder-blue:oklch(from_var(--ui-primary,var(--primary))_l_c_252)]";
export const finderDot = {
  running: "bg-(--finder-blue)",
  waiting: "bg-warning",
  done: "bg-success",
  failed: "bg-destructive",
  idle: "",
};
export const finderMotion = `[data-slot="agent-finder"] [data-finder-highlight]{background-color:oklch(from var(--finder-blue) min(l,0.51) c h)}
@keyframes ui-finder-enter{from{opacity:0;transform:translateY(3px)}}
@media(prefers-reduced-motion:no-preference){[data-slot="agent-finder"] [role="option"]{animation:ui-finder-enter var(--ui-duration-normal) var(--ui-ease-out) backwards}}
@keyframes ui-finder-progress{from{transform:translateX(-100%)}to{transform:translateX(300%)}}
@media(prefers-reduced-motion:no-preference){[data-slot="agent-finder"] [data-indeterminate]{animation:ui-finder-progress calc(4 * var(--ui-duration-slow)) linear infinite}}`;
export interface FinderAgent {
  id: string;
  name: string;
  status?: "running" | "waiting" | "failed" | "done" | "idle";
  progress?: number;
  model?: string;
  logo?: ReactNode;
  task?: string;
  tokens?: number;
  cost?: number;
  updated?: string;
  children?: readonly FinderAgent[];
  files?: readonly FinderFile[];
}
export interface FinderFile {
  id: string;
  name: string;
  type?: string;
  logo?: ReactNode;
  tool?: string;
  detail?: string;
  size?: string;
  duration?: string;
  updated?: string;
  failed?: boolean;
  request?: string;
  response?: string;
}
export type FinderAction =
  | "open"
  | "info"
  | "quick-look"
  | "pause"
  | "start"
  | "restart"
  | "duplicate"
  | "copy-id"
  | "retry"
  | "copy-request"
  | "copy-response"
  | "remove";
export interface AgentFinderProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  agents: readonly FinderAgent[];
  subtitle?: string;
  defaultView?: "icons" | "list";
  onOpen?: (agent: FinderAgent) => void;
  onOpenFile?: (file: FinderFile, agent: FinderAgent) => void;
  onSelect?: (agent: FinderAgent | null, file?: FinderFile) => void;
  onAction?: (action: FinderAction, agent: FinderAgent, file?: FinderFile) => void;
  onArrange?: (
    positions: Record<string, { x: number; y: number }>,
    folder: FinderAgent | null,
  ) => void;
}
const FolderProgress = ({ value, preview }: { value: number | undefined; preview?: boolean }) => (
  <span
    className={
      preview
        ? "block h-[3px] w-[72px] overflow-hidden rounded-full bg-foreground/10"
        : "absolute inset-x-3.5 bottom-1 h-[4px] overflow-hidden rounded-full bg-foreground/10"
    }
  >
    <span
      data-indeterminate={value === undefined || undefined}
      className="block h-full rounded-full bg-(--finder-blue) transition-[width] duration-(--ui-duration-normal)"
      style={{ width: value === undefined ? "30%" : Math.max(0, Math.min(value, 1)) * 100 + "%" }}
    />
  </span>
);

// 每个数字是一个 3 × 3 点阵，按智能体标识选取，排序、刷新都不会改变图案。
const finderMarks = [0b111000111, 0b101101010, 0b101010101, 0b111101000, 0b010111010, 0b000111111];

function FolderMark({ id }: { id: string }) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const mark = finderMarks[hash % finderMarks.length]!;
  return (
    <g fill="oklch(from currentColor 0.45 calc(c * 0.6) 246)" opacity="0.65">
      {Array.from({ length: 9 }, (_, i) =>
        mark & (1 << i) ? (
          <rect
            key={i}
            x={29 + (i % 3) * 8}
            y={35 + Math.floor(i / 3) * 8}
            width="6"
            height="6"
            rx="1.5"
          />
        ) : null,
      )}
    </g>
  );
}

function FolderArt({ id, compact }: { id: string; compact: boolean }) {
  const uid = useId();
  return (
    <svg viewBox="0 0 80 80" className="block size-full text-signal">
      <defs>
        <linearGradient id={`${uid}-tab`} x2="0" y2="1">
          <stop stopColor="oklch(from currentColor 0.68 calc(c * 0.75) 248)" />
          <stop offset="0.28" stopColor="oklch(from currentColor 0.51 calc(c * 0.7) 249)" />
        </linearGradient>
        <linearGradient id={`${uid}-face`} x2="0" y2="1">
          <stop stopColor="oklch(from currentColor 0.92 calc(c * 0.28) 229)" />
          <stop offset="0.06" stopColor="oklch(from currentColor 0.81 calc(c * 0.52) 235)" />
          <stop offset="0.9" stopColor="oklch(from currentColor 0.72 calc(c * 0.66) 242)" />
          <stop offset="1" stopColor="oklch(from currentColor 0.67 calc(c * 0.7) 245)" />
        </linearGradient>
      </defs>
      <rect x="2" y="23" width="76" height="51" rx="6" fill="currentColor" fillOpacity="0.14" />
      <path d="M3 28V14Q3 8 9 8H27C33 8 33 15 39 15H71Q77 15 77 21V28Z" fill={`url(#${uid}-tab)`} />
      <path d="M5 22Q5 19 10 19H70Q75 19 75 22" className="fill-primary-foreground" opacity="0.6" />
      <rect x="1" y="20" width="78" height="52" rx="6" fill={`url(#${uid}-face)`} />
      {!compact && (
        <>
          <path
            d="M2 27Q2 21 8 21H72Q78 21 78 27M4 66Q4 70 9 70H71Q76 70 76 66"
            fill="none"
            className="stroke-primary-foreground"
            strokeOpacity="0.35"
          />
          <FolderMark id={id} />
        </>
      )}
    </svg>
  );
}

function PaperShape({ lined }: { lined: boolean }) {
  const uid = useId();
  return (
    <svg viewBox="0 0 80 80" className="block size-full text-signal">
      <defs>
        <linearGradient id={`${uid}-paper`} x2="0" y2="1">
          <stop stopColor="oklch(from currentColor 1 0 h)" />
          <stop offset="1" stopColor="oklch(from currentColor 0.95 calc(c * 0.025) h)" />
        </linearGradient>
        <linearGradient id={`${uid}-fold`} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="oklch(from currentColor 0.84 calc(c * 0.04) h)" />
          <stop offset="0.5" stopColor="oklch(from currentColor 0.98 0 h)" />
        </linearGradient>
      </defs>
      <path
        d="M16 3H48L69 24V76Q69 80 65 80H16Q11 80 11 75V8Q11 3 16 3Z"
        fill="oklch(from currentColor 0.3 calc(c * 0.12) h)"
        fillOpacity="0.2"
      />
      <path
        d="M16 1H48L69 22V73Q69 78 64 78H16Q11 78 11 73V6Q11 1 16 1Z"
        fill={`url(#${uid}-paper)`}
        stroke="oklch(from currentColor 0.5 calc(c * 0.1) h)"
        strokeOpacity="0.32"
      />
      <path d="M47 2V18Q47 25 54 25L69 22Z" fill="currentColor" fillOpacity="0.1" />
      <path d="M48 1V16Q48 22 54 22H69Z" fill={`url(#${uid}-fold)`} />
      {lined && (
        <path
          d="M27 32H53M27 40H53M27 48H44"
          stroke="currentColor"
          strokeWidth="3"
          strokeOpacity="0.5"
        />
      )}
    </svg>
  );
}
function FileArt({ file, compact }: { file: FinderFile; compact: boolean }) {
  const dot = file.name.lastIndexOf(".");
  return (
    <>
      <PaperShape lined={!compact && !file.logo} />
      {!compact && (
        <>
          {file.logo != null && (
            <span className="absolute inset-[33%] grid place-items-center overflow-hidden text-[0.3em] leading-none text-[oklch(from_var(--ui-signal,var(--signal))_0.35_0.02_h)] [&>*]:size-full">
              {file.logo}
            </span>
          )}
          <span className="absolute inset-x-[17%] bottom-[7%] truncate text-center font-sans text-[0.13em] leading-none font-medium text-[oklch(from_var(--ui-signal,var(--signal))_0.5_0.01_h)]">
            {dot > 0 && dot < file.name.length - 1
              ? file.name.slice(dot + 1).toUpperCase()
              : finderFileType(file)}
          </span>
        </>
      )}
    </>
  );
}

function FinderIcon({
  agent,
  file,
  size,
}: {
  agent: FinderAgent;
  file?: FinderFile | undefined;
  size: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none relative inline-block shrink-0 align-middle leading-none select-none"
      style={{ width: size, height: size, fontSize: size }}
    >
      {file ? (
        <FileArt file={file} compact={size < 32} />
      ) : (
        <FolderArt id={agent.id} compact={size < 32} />
      )}
    </span>
  );
}
interface ChromeProps {
  nav: FinderNav;
  title: string;
  subtitle: string | undefined;
}
interface BarProps extends ChromeProps {
  icons: boolean;
  switchView: (icons: boolean) => void;
  query: string;
  search: (q: string) => void;
}
const ViewSwitch = ({ icons, switchView }: Pick<BarProps, "icons" | "switchView">) => {
  const group = useId();
  return (
    <div
      role="radiogroup"
      aria-label="视图"
      className="flex h-7 shrink-0 items-center gap-0.5 rounded-lg bg-muted/80 p-0.5"
    >
      {[true, false].map((value) => {
        const Icon = value ? LayoutGrid : List;
        const label = value ? "图标" : "列表";
        return (
          <label
            key={label}
            title={label}
            className={cn(
              finderButton,
              "relative h-6 min-w-7 has-focus-visible:ring-2 has-focus-visible:ring-ring",
              icons === value && "bg-card text-foreground shadow-sm",
            )}
          >
            <input
              name={group}
              type="radio"
              checked={icons === value}
              aria-label={label}
              className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
              onChange={() => switchView(value)}
            />
            <Icon aria-hidden="true" className="pointer-events-none" />
          </label>
        );
      })}
    </div>
  );
};

const FinderSearch = ({
  name,
  query,
  search,
}: Pick<BarProps, "query" | "search"> & { name: string }) => (
  <label className="relative flex h-7 w-7 shrink-0 items-center rounded-lg bg-muted/80 text-muted-foreground focus-within:ring-2 focus-within:ring-ring @min-[420px]/finder:w-[118px] @min-[600px]/finder:w-[170px] @max-[420px]/finder:focus-within:absolute @max-[420px]/finder:focus-within:inset-x-2 @max-[420px]/finder:focus-within:w-auto @max-[420px]/finder:focus-within:bg-muted">
    <Search aria-hidden="true" className="pointer-events-none absolute left-2 size-3" />
    <input
      type="search"
      aria-label={"搜索：" + name}
      value={query}
      onChange={(e) => search(e.target.value)}
      className="size-full min-w-0 appearance-none border-0 bg-transparent py-0 pr-0 pl-7 font-sans text-xs text-foreground outline-none placeholder:text-muted-foreground"
      placeholder="搜索"
    />
  </label>
);
const FinderToolbar = ({ nav, title, subtitle, icons, switchView, query, search }: BarProps) => {
  const name = nav.folder?.name ?? title;
  return (
    <div className="flex h-[52px] items-center gap-1 border-0 border-b border-solid border-border bg-muted/15 px-1 @min-[460px]/finder:gap-2 @min-[460px]/finder:px-3">
      <div className="flex">
        <button
          type="button"
          aria-label="后退"
          disabled={!nav.back}
          className={cn(finderButton, finderFocus)}
          onClick={() => nav.navigate("back")}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="前进"
          disabled={!nav.forward}
          className={cn(finderButton, finderFocus)}
          onClick={() => nav.navigate("forward")}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className="mr-auto min-w-0 flex-1">
        <div
          className="truncate text-[13px] font-semibold leading-5 @min-[400px]/finder:text-sm"
          title={name}
        >
          {name}
        </div>
        <div className="hidden truncate text-[11px] text-muted-foreground @min-[400px]/finder:block">
          {nav.folder ? finderSummary(nav.folder) : subtitle}
        </div>
      </div>
      <ViewSwitch icons={icons} switchView={switchView} />
      <FinderSearch name={name} query={query} search={search} />
    </div>
  );
};

const FinderFooter = ({
  nav,
  title,
  total,
  running,
}: {
  nav: FinderNav;
  title: string;
  total: number;
  running: number;
}) => (
  <div className="flex h-[26px] items-center gap-1 border-0 border-t border-solid border-border bg-muted/20 px-2 text-[11px] @min-[400px]/finder:px-4">
    <div className="mr-auto flex min-w-0 items-center gap-1">
      {[null, ...nav.path].map((folder, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
          )}
          <button
            type="button"
            onClick={() => nav.navigate(i)}
            className={cn(
              finderButton,
              finderFocus,
              "h-5 min-w-0 shrink gap-1 px-0.5 text-[11px] text-foreground [&_svg]:size-3.5",
            )}
          >
            <FinderIcon agent={folder ?? { id: "", name: title }} size={14} />
            <span className="truncate">{folder?.name ?? title}</span>
          </button>
        </Fragment>
      ))}
    </div>
    <span className="shrink-0 text-muted-foreground tabular-nums">
      {total} 项
      {running > 0 && (
        <span className="hidden @min-[400px]/finder:inline">，{running} 项运行中</span>
      )}
    </span>
  </div>
);

const RunInfo = ({
  agents,
  title,
  subtitle,
  total,
}: {
  agents: readonly FinderAgent[];
  title: string;
  subtitle: string | undefined;
  total: number;
}) => {
  const stats = finderTotals(agents);
  const fields = [
    ["智能体", stats.count],
    ["工具调用", stats.files],
    ["失败调用", stats.failed],
    ["Token", stats.tokens.toLocaleString("en-US")],
    ["费用", "$" + stats.cost.toFixed(2)],
  ];
  return (
    <div className="h-full px-4 pt-10 text-center text-muted-foreground">
      <div className="flex justify-center">
        <FinderIcon agent={{ id: "", name: title }} size={76} />
      </div>
      <div className="mt-3 truncate text-sm font-semibold text-foreground">{title}</div>
      <div className="mt-1">{total} 个智能体</div>
      <div className="mt-2 truncate">{subtitle}</div>
      <div className="mt-3 border-0 border-b border-solid border-border pb-1 text-left font-semibold text-foreground">
        本次运行
      </div>
      {fields.map(([label, value]) => (
        <div key={label} className="mt-2 flex justify-between">
          <span>{label}</span>
          <span className="text-foreground tabular-nums">{value}</span>
        </div>
      ))}
    </div>
  );
};
interface InspectorProps {
  entry: FinderEntry;
  quick: boolean;
  close: () => void;
  returnTo: RefObject<HTMLElement | null>;
}
const FinderInspector = ({ entry, quick, close, returnTo }: InspectorProps) => (
  <Dialog.Root
    open
    onOpenChange={(open) => {
      if (!open) close();
    }}
  >
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-(--ui-z-overlay) bg-foreground/20" />
      <Dialog.Popup
        finalFocus={returnTo}
        className={cn(
          "fixed top-1/2 left-1/2 z-(--ui-z-modal) box-border flex max-h-[85dvh] max-w-[94vw] -translate-1/2 flex-col overflow-hidden rounded-2xl border border-solid border-border bg-card font-sans text-xs text-card-foreground shadow-xl outline-none [&_*]:box-border",
          quick ? "w-[480px]" : "w-80",
        )}
      >
        <div className="flex min-h-11 shrink-0 items-center gap-2 border-0 border-b border-solid border-border px-3">
          <FinderIcon agent={entry.agent} file={entry.file} size={18} />
          <Dialog.Title className="m-0 flex-1 truncate text-sm font-medium">
            {entryName(entry)}
          </Dialog.Title>
          <Dialog.Close aria-label="关闭" className={cn(finderButton, finderFocus)}>
            <X aria-hidden="true" />
          </Dialog.Close>
        </div>
        {quick && entry.file ? (
          <FileQuickLook file={entry.file} />
        ) : (
          <div className="min-h-0 h-[400px]">
            <FinderPreview agent={entry.agent} file={entry.file} />
          </div>
        )}
      </Dialog.Popup>
    </Dialog.Portal>
  </Dialog.Root>
);
const dotStyle = ({ agent, file }: FinderEntry) =>
  file ? (file.failed ? "failed" : "idle") : (agent.status ?? "idle");
const Dot = ({ entry }: { entry: FinderEntry }) => {
  const color = finderDot[dotStyle(entry)];
  return color ? (
    <span
      aria-hidden="true"
      className={cn("size-1.5 shrink-0 rounded-full ring-1 ring-card/80", color)}
    />
  ) : null;
};
const compactCount = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const formatTokens = (n: number | undefined) => {
  if (n === undefined) return "";
  return n < 1000000 ? n.toLocaleString("en-US") : compactCount.format(n);
};
interface EntryProps {
  entry: FinderEntry;
  ctx: ExplorerKeys;
  mutable: boolean;
}
const LabelRow = ({ entry, ctx }: { entry: FinderEntry; ctx: ExplorerKeys }) => {
  const { agent, file, key, depth } = entry;
  const expanded = ctx.state.expanded.has(key);
  return (
    <td
      className="flex min-w-0 items-center gap-1.5"
      style={{ paddingLeft: Math.min(depth * 14, 56) }}
    >
      <span data-disclosure="" className="flex size-4 shrink-0 items-center justify-center">
        {!file && hasItems(agent) && (
          <ChevronRight
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-fast)",
              expanded && "rotate-90",
            )}
            aria-hidden="true"
          />
        )}
      </span>
      <FinderIcon agent={agent} file={file} size={16} />
      <span className="truncate">{entryName(entry)}</span>
      <Dot entry={entry} />
    </td>
  );
};

const RowCells = ({ entry, ctx }: Pick<EntryProps, "entry" | "ctx">) => {
  const { agent, file } = entry;
  const logo = file ? file.logo : agent.logo;
  return (
    <>
      <LabelRow entry={entry} ctx={ctx} />
      <td className="truncate">{file ? finderFileType(file) : finderStatus(agent)}</td>
      <td className="hidden min-w-0 items-center gap-1 @min-[496px]/files:flex">
        {logo && (
          <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-3.5">
            {logo}
          </span>
        )}
        <span className="truncate">{file ? file.tool : agent.model}</span>
      </td>
      <td className="hidden truncate text-right tabular-nums @min-[340px]/files:block">
        {file ? file.size : formatTokens(agent.tokens)}
      </td>
    </>
  );
};

const IconLabel = ({ entry, selected }: { entry: FinderEntry; selected: boolean }) => {
  const { agent, file } = entry;
  return (
    <>
      <span
        className={cn(
          "relative flex size-[74px] max-w-full shrink-0 items-center justify-center rounded-lg",
          selected && "bg-foreground/10",
        )}
      >
        <FinderIcon agent={agent} file={file} size={56} />
        {!file && agent.status === "running" && <FolderProgress value={agent.progress} />}
      </span>
      <span
        data-finder-highlight={selected || undefined}
        className={cn(
          "mt-1 inline-flex max-w-full items-center justify-center gap-1 rounded-sm px-1 py-px",
          selected && "text-primary-foreground",
        )}
      >
        <Dot entry={entry} />
        <span className="line-clamp-2 min-w-0 text-center wrap-anywhere">{entryName(entry)}</span>
      </span>
    </>
  );
};

const entryEvents = (entry: FinderEntry, ctx: ExplorerKeys) => {
  const { state } = ctx;
  const props: HTMLAttributes<HTMLElement> = {
    title: entryName(entry),
    "aria-label": entryLabel(entry),

    tabIndex: (state.current ?? state.rows[0]) === entry ? 0 : -1,
    onFocus: (e) => {
      state.returnTo.current = e.currentTarget;
    },
    onClick: (e) => {
      state.select(entry);
      if (
        !entry.file &&
        hasItems(entry.agent) &&
        (e.target as Element).closest("[data-disclosure]")
      )
        state.toggle(entry.key);
    },
    onDoubleClick: (e) => {
      if (!(e.target as Element).closest("[data-disclosure]")) state.perform("open", entry);
    },
    onKeyDown: (e) => {
      ctx.shortcuts(e);
      if (!e.defaultPrevented) entryKey(e, entry, ctx);
    },
  };
  return { ...props, "data-finder-entry": entry.key };
};

const MovableIcon = ({ entry, ctx }: Pick<EntryProps, "entry" | "ctx">) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  return (
    <motion.div
      style={{ x, y }}
      onPanStart={() => ctx.state.select(entry)}
      onPan={(_, info) => {
        x.set(info.offset.x);
        y.set(info.offset.y);
      }}
      onPanEnd={(event, info) => {
        x.set(0);
        y.set(0);
        if (event.type !== "pointercancel") ctx.move(entry.key, info.offset.x, info.offset.y);
      }}
      className="flex flex-col items-center"
    >
      <IconLabel entry={entry} selected={ctx.state.current === entry} />
    </motion.div>
  );
};

const renderEntry = ({ entry, ctx }: Pick<EntryProps, "entry" | "ctx">) => {
  const { state, layout } = ctx;
  const selected = state.current === entry;
  const position = layout.positions.get(entry.key)!;
  const events = entryEvents(entry, ctx);
  if (!ctx.icons)
    return (
      <tr
        {...events}
        data-finder-highlight={selected || undefined}
        aria-selected={selected}
        aria-level={entry.depth + 1}
        aria-expanded={
          !entry.file && hasItems(entry.agent) ? state.expanded.has(entry.key) : undefined
        }
        className={cn(
          finderColumns,
          finderFocus,
          "h-6 cursor-default gap-1 rounded-md pr-2 pl-1 select-none [@media(pointer:coarse)]:h-10",
          selected ? "text-primary-foreground" : "odd:bg-muted/50",
        )}
      >
        <RowCells entry={entry} ctx={ctx} />
      </tr>
    );
  return (
    <div
      {...events}
      role={"option" as const}
      aria-selected={selected}
      className={cn(finderFocus, "absolute h-[114px] cursor-default rounded-lg select-none")}
      style={{ left: position.x, top: position.y, width: layout.size }}
    >
      <MovableIcon entry={entry} ctx={ctx} />
    </div>
  );
};
const FinderItem = ({ entry, ctx, mutable }: EntryProps) => {
  const { state } = ctx;
  return (
    <EntryMenu
      entry={entry}
      mutable={mutable}
      action={(id) => state.perform(id, entry)}
      select={() => state.select(entry)}
    >
      {renderEntry({ entry, ctx })}
    </EntryMenu>
  );
};

const ColumnNames = () => (
  <tr
    className={cn(
      finderColumns,
      "text-left [&_th]:font-normal sticky top-0 z-(--ui-z-sticky) h-7 gap-1 bg-card pr-2 pl-1 text-[11px] text-muted-foreground",
    )}
  >
    <th className="pl-6">名称</th>
    <th>状态</th>
    <th className="hidden @min-[496px]/files:block">模型 / 工具</th>
    <th className="hidden text-right @min-[340px]/files:block">Token / 大小</th>
  </tr>
);
interface ExplorerKeys {
  shortcuts: (event: KeyboardEvent) => void;
  state: EntryState;
  layout: IconLayout;
  icons: boolean;
  move: (id: string, dx: number, dy: number) => void;
}
const branchKey = (entry: FinderEntry) => !entry.file && hasItems(entry.agent);
const listTarget = ({ rows, expanded, toggle }: EntryState, entry: FinderEntry, key: string) => {
  const index = rows.indexOf(entry);
  switch (key) {
    case "ArrowUp":
      return rows[index - 1];
    case "ArrowDown":
      return rows[index + 1];
    case "Home":
      return rows[0];
    case "End":
      return rows.at(-1);
    case "ArrowLeft":
      if (expanded.has(entry.key)) toggle(entry.key);
      else return rows.find((row) => row.key === entry.parentKey);
      break;
    case "ArrowRight":
      if (!branchKey(entry)) break;
      if (expanded.has(entry.key)) return rows[index + 1];
      toggle(entry.key);
      break;
  }
};

const contextKey = (el: HTMLElement) => {
  const bounds = el.getBoundingClientRect();
  el.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      button: 2,
      clientX: bounds.x + 20,
      clientY: bounds.y + 18,
    }),
  );
};

const moveFocus = (event: KeyboardEvent<HTMLElement>, entry: FinderEntry, ctx: ExplorerKeys) => {
  const { key } = event;
  const { state, layout, icons, move } = ctx;
  if (icons && event.altKey && arrowDelta(key)) {
    const delta = iconJump(layout, key);
    move(entry.key, delta.x, delta.y);
    return;
  }
  const id = icons ? iconNeighbor(entry.key, layout, key) : undefined;
  const target = icons ? state.rows.find((row) => row.key === id) : listTarget(state, entry, key);
  if (!target) return;
  const root = event.currentTarget.closest("[data-finder-items]");
  const el = root?.querySelectorAll<HTMLElement>("[data-finder-entry]")[state.rows.indexOf(target)];
  state.select(target);
  el?.focus();
};
const isMoveKey = (key: string) => arrowDelta(key) || key === "Home" || key === "End";
const entryKey = (event: KeyboardEvent<HTMLElement>, item: FinderEntry, ctx: ExplorerKeys) => {
  const { state } = ctx;
  const { key } = event;
  if (event.metaKey || event.ctrlKey) return;
  if (key === "Enter") state.perform("open", item);
  else if (key === " ") state.perform("quick-look", item);
  else if (key === "ContextMenu" || (key === "F10" && event.shiftKey))
    contextKey(event.currentTarget);
  else if (key === "Escape") state.select(undefined);
  else if (isMoveKey(key)) moveFocus(event, item, ctx);
  else return;
  event.preventDefault();
};
type Locations = Parameters<NonNullable<AgentFinderProps["onArrange"]>>[0];
interface FinderPoint {
  x: number;
  y: number;
}
interface IconLayout {
  step: number;
  size: number;
  columns: number;
  width: number;
  positions: Map<string, FinderPoint>;
}
const rowStep = 124;
const fitX = (width: number, size: number, x: number) => Math.max(0, Math.min(width - size, x));
const fitY = (y: number) => Math.max(0, y);
const iconLayout = (
  rows: FinderEntry[],
  width: number,
  saved: Map<string, FinderPoint> | undefined,
): IconLayout => {
  const columns = Math.max(3, Math.floor((width - 22) / 106));
  const step = Math.min(110, Math.floor(width / columns));
  const size = Math.min(100, step);
  const left = Math.min(20, Math.floor((width - step * columns) / 2)) + (step - size) / 2;
  const positions = new Map<string, FinderPoint>();
  const occupied: FinderPoint[] = [];
  for (const [i, row] of rows.entries()) {
    const stored = saved?.get(row.key);
    const slot = (index: number) => ({
      x: left + (index % columns) * step,
      y: 22 + Math.floor(index / columns) * rowStep,
    });
    let point = stored && stored.x + size <= width ? stored : slot(i);
    if (saved) {
      let index = i;
      while (
        occupied.some((p) => Math.abs(p.x - point.x) < size * 0.65 && Math.abs(p.y - point.y) < 90)
      )
        point = slot(++index);
      occupied.push(point);
    }
    positions.set(row.key, point);
  }
  return { columns, step, size, width, positions };
};

const arrowDelta = (key: string) => {
  switch (key) {
    case "ArrowUp":
      return [0, -1] as const;
    case "ArrowDown":
      return [0, 1] as const;
    case "ArrowRight":
      return [1, 0] as const;
    case "ArrowLeft":
      return [-1, 0] as const;
  }
};
const iconNeighbor = (selected: string, layout: IconLayout, key: string) => {
  const origin = layout.positions.get(selected)!;
  const [x, y] = arrowDelta(key) ?? [0, 0];
  let best = Infinity;
  let target = selected;
  for (const [id, point] of layout.positions) {
    if (key === "Home" || key === "End") {
      const score = (point.y * layout.width + point.x) * (key === "Home" ? 1 : -1);
      if (score < best) {
        best = score;
        target = id;
      }
      continue;
    }
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
    const forward = x * dx + y * dy;
    if (forward <= 0) continue;
    const score = Math.hypot(forward, (dy * x - dx * y) * 2);
    if (score < best) {
      best = score;
      target = id;
    }
  }
  return target;
};

const moveIcon = (layout: IconLayout, key: string, dx: number, dy: number) => {
  const next = new Map(layout.positions);
  const origin = next.get(key)!;
  const target = { x: fitX(layout.width, layout.size, origin.x + dx), y: fitY(origin.y + dy) };
  for (const [id, point] of next) {
    if (id === key) continue;
    if (Math.abs(point.x - target.x) < layout.size * 0.5 && Math.abs(point.y - target.y) < 58) {
      next.set(id, origin);
      break;
    }
  }
  next.set(key, target);
  return next;
};
const folderPositions = (rows: FinderEntry[], points: Map<string, FinderPoint>): Locations =>
  Object.fromEntries(rows.map((row) => [row.file?.id ?? row.agent.id, points.get(row.key)!]));
const iconJump = (layout: IconLayout, key: string) => {
  const [x, y] = arrowDelta(key)!;
  return { x: x * layout.step, y: y * rowStep };
};
const commands = {
  open: ["打开", FolderOpen],
  info: ["显示简介", Info],
  "quick-look": ["快速查看", Eye],
  pause: ["暂停", Pause],
  start: ["启动", Play],
  restart: ["重新启动", RotateCw],
  duplicate: ["制作副本", Copy],
  "copy-id": ["复制智能体 ID", Copy],
  retry: ["重试", RotateCw],
  "copy-request": ["复制请求", Copy],
  "copy-response": ["复制响应", Copy],
  remove: ["移除", Trash2],
} as const;
const agentCommands = (agent: FinderEntry["agent"], entries: FinderAction[]) => {
  if (agent.status === "running") entries.push("pause");
  if (!agent.status || agent.status === "idle" || agent.status === "waiting") entries.push("start");
  entries.push(agent.status === "failed" ? "retry" : "restart");
};
const actionsFor = ({ agent, file }: FinderEntry, mutable: boolean) => {
  const entries: FinderAction[] = ["open", "info"];
  if (file) {
    entries.push("quick-look");
    if (file.failed && mutable) entries.push("retry");
    if (file.request !== undefined) entries.push("copy-request");
    if (file.response !== undefined) entries.push("copy-response");
  } else {
    if (mutable) agentCommands(agent, entries);
    entries.push("copy-id");
  }
  if (mutable) entries.push("duplicate", "remove");
  return entries;
};

interface MenuProps {
  children: ReactElement;
  entry: FinderEntry;
  mutable: boolean;
  select: () => void;
  action: (id: FinderAction) => void;
}
const EntryMenu = ({ children, entry, mutable, select, action }: MenuProps) => (
  <ContextMenu.Root
    onOpenChange={(open) => {
      if (open) select();
    }}
  >
    <ContextMenu.Trigger render={children} />
    <ContextMenu.Portal>
      <ContextMenu.Positioner className="z-(--ui-z-popover) outline-none">
        <ContextMenu.Popup className="box-border w-48 max-w-[var(--available-width)] rounded-xl border border-solid border-border bg-popover p-1 font-sans text-xs text-popover-foreground shadow-lg outline-none">
          {actionsFor(entry, mutable).map((id) => {
            const [title, Icon] = commands[id];
            return (
              <ContextMenu.Item
                key={id}
                label={title}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 outline-none data-highlighted:bg-accent [@media(pointer:coarse)]:py-2.5",
                  id === "remove" && "text-destructive",
                )}
                onClick={() => action(id)}
              >
                <Icon aria-hidden="true" className="size-3.5" />
                {title}
              </ContextMenu.Item>
            );
          })}
        </ContextMenu.Popup>
      </ContextMenu.Positioner>
    </ContextMenu.Portal>
  </ContextMenu.Root>
);
interface FinderEntry {
  agent: FinderAgent;
  file?: FinderFile | undefined;
  key: string;
  depth: number;
  parentKey?: string;
}
const statusNames = {
  running: "运行中",
  waiting: "等待中",
  failed: "失败",
  done: "已完成",
  idle: "空闲",
};
const finderStatus = (agent: FinderAgent) => statusNames[agent.status ?? "idle"];
const finderFileType = (file: FinderFile) =>
  (file.type ?? (file.name.includes(".") ? file.name.split(".").at(-1)?.toUpperCase() : "")) ||
  "文档";
const finderSummary = (agent: FinderAgent) => {
  const n = agent.children?.length ?? 0;
  const m = agent.files?.length ?? 0;
  if (!m) return n + " 个子智能体";
  return (n ? n + " 个子智能体，" : "") + m + " 份文档";
};
const entryName = ({ agent, file }: FinderEntry) => file?.name ?? agent.name;
const entryLabel = ({ agent, file }: FinderEntry) =>
  file
    ? [file.name, finderFileType(file), file.failed ? "失败" : ""].filter(Boolean).join("，")
    : [agent.name, finderStatus(agent), finderSummary(agent)].join("，");
const hasItems = (agent: FinderAgent) => Boolean(agent.children?.length || agent.files?.length);
const finderPath = (agents: readonly FinderAgent[], ids: readonly string[]) => {
  let list = agents;
  const path: FinderAgent[] = [];
  for (const id of ids) {
    const agent = list.find((a) => a.id === id);
    if (!agent) break;
    path.push(agent);
    list = agent.children ?? [];
  }
  return path;
};

const finderEntries = (
  agents: readonly FinderAgent[],
  folder: FinderAgent | null,
  expanded: ReadonlySet<string> | undefined,
  query: string,
) => {
  const rows: FinderEntry[] = [];
  const filter = query.trim().toLowerCase();
  const matches = (depth: number, name: string) => depth > 0 || name.toLowerCase().includes(filter);
  const childrenOf = (parent: FinderAgent | null) => (parent ? (parent.children ?? []) : agents);
  const visit = (parent: FinderAgent | null, depth: number, parentKey: string) => {
    const children = childrenOf(parent);
    for (const agent of children) {
      if (!matches(depth, agent.name)) continue;
      const key = parentKey + "/d:" + encodeURIComponent(agent.id);
      rows.push({ agent, depth, key, parentKey });
      if (expanded?.has(key)) visit(agent, depth + 1, key);
    }
    if (!parent?.files) return;
    for (const file of parent.files) {
      if (!matches(depth, file.name)) continue;
      rows.push({
        agent: parent,
        file,
        depth,
        key: parentKey + "/f:" + encodeURIComponent(file.id),
        parentKey,
      });
    }
  };
  visit(folder, 0, "");
  return rows;
};

const pathToEntry = (entry: FinderEntry, rows: FinderEntry[]) => {
  const ids: string[] = [];
  let node: FinderEntry | undefined = entry;
  while (node) {
    ids.unshift(node.agent.id);
    const parentKey: string | undefined = node.parentKey;
    node = parentKey ? rows.find((row) => row.key === parentKey) : undefined;
  }
  return ids;
};

const finderTotals = (agents: readonly FinderAgent[]) => {
  let count = 0,
    files = 0,
    failed = 0,
    tokens = 0,
    cost = 0;
  const visit = (agent: FinderAgent) => {
    count++;
    tokens += agent.tokens ?? 0;
    cost += agent.cost ?? 0;
    for (const file of agent.files ?? []) {
      files++;
      if (file.failed) failed++;
    }
    agent.children?.forEach(visit);
  };
  agents.forEach(visit);
  return { count, files, failed, tokens, cost };
};
type Trail = { items: string[][]; index: number };
const useFinderNavigation = (agents: readonly FinderAgent[]) => {
  const [history, setHistory] = useState<Trail>({ items: [[]], index: 0 });
  const { items, index } = history;
  const path = finderPath(agents, items[index]!);
  const ids = path.map((a) => a.id);
  const back = index > 0;
  const forward = index < items.length - 1;
  const visit = (next: string[]) => {
    if (ids.length === next.length && ids.every((id, i) => next[i] === id)) return;
    setHistory({ items: [...items.slice(0, index + 1), next], index: index + 1 });
  };
  const navigate = (target: number | "back" | "forward" | "up") => {
    if (target === "back" || target === "forward") {
      if (target === "back" ? back : forward)
        setHistory({ items, index: index + (target === "back" ? -1 : 1) });
    } else visit(ids.slice(0, target === "up" ? -1 : target));
  };
  return {
    path,
    folder: path.at(-1) ?? null,
    enter: (segments: string[]) => visit([...ids, ...segments]),
    back,
    forward,
    navigate,
  };
};
type FinderNav = ReturnType<typeof useFinderNavigation>;
const previewDot = {
  running: "size-1.5 rounded-full bg-primary",
  waiting: "size-1.5 rounded-full bg-warning",
  failed: "size-1.5 rounded-full bg-destructive",
  done: "size-1.5 rounded-full bg-success",
  idle: "hidden",
};

function PreviewStatus({
  status,
  children,
}: {
  status: keyof typeof previewDot;
  children: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={previewDot[status]} />
      <span className={status === "failed" ? "text-destructive" : undefined}>{children}</span>
    </span>
  );
}

function ToolResult({ file }: { file: FinderFile }) {
  return file.failed ? (
    <PreviewStatus status="failed">失败</PreviewStatus>
  ) : (
    <PreviewStatus status="done">成功</PreviewStatus>
  );
}

function PreviewValue({ logo, children }: { logo?: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      {logo != null && (
        <span
          aria-hidden="true"
          className="grid size-3.5 shrink-0 place-items-center overflow-hidden [&>*]:size-full"
        >
          {logo}
        </span>
      )}
      <span className="min-w-0">{children}</span>
    </span>
  );
}

function PreviewRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2 py-1">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="m-0 flex min-w-0 justify-end text-right tabular-nums">{children}</dd>
    </div>
  );
}

function AgentDetails({ agent }: { agent: FinderAgent }) {
  const { failed } = finderTotals([agent]);
  return (
    <>
      <PreviewRow label="状态">
        <PreviewStatus status={agent.status ?? "idle"}>{finderStatus(agent)}</PreviewStatus>
      </PreviewRow>
      {agent.model && (
        <PreviewRow label="模型">
          <PreviewValue logo={agent.logo}>{agent.model}</PreviewValue>
        </PreviewRow>
      )}
      {failed > 0 && (
        <PreviewRow label="失败调用">
          <PreviewStatus status="failed">{failed}</PreviewStatus>
        </PreviewRow>
      )}
      {agent.tokens != null && (
        <PreviewRow label="词元数">{agent.tokens.toLocaleString("zh-CN")}</PreviewRow>
      )}
      {agent.cost != null && (
        <PreviewRow label="费用">
          ${agent.cost.toFixed(agent.cost > 0 && agent.cost < 1 ? 3 : 2)}
        </PreviewRow>
      )}
      {agent.updated && <PreviewRow label="最近活动">{agent.updated}</PreviewRow>}
    </>
  );
}

const scrollablePreview = { tabIndex: 0, role: "region" } as const;
const FileMetadata = ({ file, agent }: { file: FinderFile; agent: FinderAgent }) => (
  <>
    {file.tool && (
      <PreviewRow label="工具">
        <PreviewValue logo={file.logo}>{file.tool}</PreviewValue>
      </PreviewRow>
    )}
    <PreviewRow label="结果">
      <ToolResult file={file} />
    </PreviewRow>
    {file.duration && <PreviewRow label="耗时">{file.duration}</PreviewRow>}
    <PreviewRow label="调用方">
      <PreviewValue logo={<FinderIcon agent={agent} size={14} />}>{agent.name}</PreviewValue>
    </PreviewRow>
    {file.updated && <PreviewRow label="调用时间">{file.updated}</PreviewRow>}
  </>
);
const PreviewProgress = ({ agent }: { agent: FinderAgent | undefined }) => (
  <div className="flex h-4 items-center">
    {agent?.status === "running" && <FolderProgress value={agent.progress} preview />}
  </div>
);

function FinderPreview({ agent, file }: { agent: FinderAgent; file?: FinderFile | undefined }) {
  const id = useId();
  const name = file?.name ?? agent.name;
  const description = file ? file.detail : agent.task;
  return (
    <div
      key={JSON.stringify([agent.id, file?.id])}
      {...scrollablePreview}
      aria-label={`${name}的详细信息 ${id}`}

      className="box-border min-h-0 max-h-[362px] w-full min-w-0 overflow-y-auto overscroll-contain px-4 pt-7 pb-4 text-xs leading-[18px] wrap-anywhere whitespace-normal text-foreground select-text focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex flex-col items-center text-center">
        <FinderIcon agent={agent} file={file} size={76} />
        <PreviewProgress agent={file ? undefined : agent} />
        <p className="m-0 text-sm leading-5 font-semibold">{name}</p>
        <p className="m-0 mt-0.5 leading-4 text-muted-foreground">
          {file
            ? [finderFileType(file), file.size].filter(Boolean).join(" · ")
            : `智能体 · ${finderSummary(agent)}`}
        </p>
        {description && (
          <p className="m-0 mt-2 leading-4 whitespace-pre-wrap text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <p className="m-0 mt-4 border-0 border-b border-solid border-border pb-1 text-left font-semibold">
        {file ? "工具调用" : "信息"}
      </p>
      <dl className="m-0 pt-0.5 text-left">
        {file ? <FileMetadata file={file} agent={agent} /> : <AgentDetails agent={agent} />}
      </dl>
    </div>
  );
}

function FileQuickLook({ file }: { file: FinderFile }) {
  return (
    <div className="flex max-h-[min(362px,60dvh)] min-h-0 min-w-0 flex-col text-left text-xs leading-[18px] wrap-anywhere whitespace-normal text-foreground select-text">
      <div
        {...scrollablePreview}
        aria-label="请求与响应"

        className="min-h-0 overflow-y-auto overscroll-contain p-3.5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {file.detail && file.response == null && <p className="m-0 mb-3.5">{file.detail}</p>}
        <p className="m-0 mb-1 text-muted-foreground">请求</p>
        <pre className="m-0 rounded-md bg-muted px-3 py-2.5 font-mono whitespace-pre-wrap">
          {file.request || "未记录请求"}
        </pre>
        <p className="m-0 mt-3.5 mb-1 text-muted-foreground">{file.failed ? "错误响应" : "响应"}</p>
        <pre
          className={
            file.failed
              ? "m-0 rounded-md bg-destructive/5 px-3 py-2.5 font-mono whitespace-pre-wrap text-destructive"
              : "m-0 rounded-md bg-muted px-3 py-2.5 font-mono whitespace-pre-wrap"
          }
        >
          {file.response || "未记录响应"}
        </pre>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-0 border-t border-solid border-border px-3.5 py-2">
        {file.tool && <PreviewValue logo={file.logo}>{file.tool}</PreviewValue>}
        {file.duration && (
          <span className="text-muted-foreground tabular-nums">{file.duration}</span>
        )}
        <span className="ml-auto flex">
          <ToolResult file={file} />
        </span>
      </div>
    </div>
  );
}
interface BrowserInputs {
  props: AgentFinderProps;
  nav: FinderNav;
  icons: boolean;
  query: string;
}
type Inspection = { key: string; quick: boolean };
const clipboardValue = (action: FinderAction, { agent, file }: FinderEntry) => {
  switch (action) {
    case "copy-id":
      return agent.id;
    case "copy-request":
      return file?.request;
    case "copy-response":
      return file?.response;
  }
};

const useInspection = ({ props, nav }: BrowserInputs, rows: FinderEntry[]) => {
  const [inspection, inspect] = useState<Inspection>();
  const [notice, notify] = useState("");
  const returnTo = useRef<HTMLElement>(null);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify("已复制");
    } catch {
      notify("复制失败，请检查剪贴板权限");
    }
  };
  const open = (agent: FinderEntry, action: FinderAction) => {
    const file = agent.file;
    if (action === "open" && file) props.onOpenFile?.(file, agent.agent);
    inspect({ key: agent.key, quick: !!file && action !== "info" });
  };
  const perform = (action: FinderAction, entry: FinderEntry) => {
    const { agent, file } = entry;
    const value = clipboardValue(action, entry);
    if (value !== undefined) void copy(value);
    if (action === "open" && !file) {
      props.onOpen?.(agent);
      nav.enter(pathToEntry(entry, rows));
    } else if (action === "open" || action === "info" || action === "quick-look") {
      open(entry, action);
    }
    props.onAction?.(action, agent, file);
  };
  return { inspection, inspect, perform, notice, returnTo };
};

const useEntries = (inputs: BrowserInputs) => {
  const { props, icons, nav, query } = inputs;
  const [expanded, setExpanded] = useState(new Set<string>());
  const rows = finderEntries(props.agents, nav.folder, icons ? undefined : expanded, query);
  const [selected, setSelected] = useState<string | undefined>(() => rows[0]?.key);
  const current = rows.find((row) => row.key === selected);
  const panel = useInspection(inputs, rows);
  const toggle = (key: string) => {
    const next = new Set(expanded);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setExpanded(next);
  };
  const select = (entry: FinderEntry | undefined) => {
    if (entry?.key === selected) return;
    setSelected(entry?.key);
    props.onSelect?.(entry?.agent ?? null, entry?.file);
  };
  return { rows, current, select, expanded, toggle, ...panel };
};
type EntryState = ReturnType<typeof useEntries>;
type Arrangements = Map<string, Map<string, FinderPoint>>;
interface WindowProps extends BrowserInputs {
  restore: () => boolean;
  folderId: string;
  saved: Arrangements;
  switchView: (icons: boolean) => void;
  search: (text: string) => void;
  title: string;
}
const useCanvas = (inputs: WindowProps, state: EntryState) => {
  const { saved, folderId, query, props, nav } = inputs;
  const pane = useRef<HTMLDivElement>(null);
  const [width, resize] = useState(584);
  const [points, save] = useState(() => saved.get(folderId));
  const { restore } = inputs;
  useLayoutEffect(() => {
    if (!restore()) return;
    const target =
      pane.current?.querySelector<HTMLElement>("[data-finder-entry]") ??
      pane.current?.parentElement?.parentElement?.querySelector<HTMLElement>(
        "button:not(:disabled)",
      );
    target?.focus({ preventScroll: true });
  }, [restore]);
  useLayoutEffect(() => {
    const node = pane.current!;
    if (typeof ResizeObserver === "undefined") return;
    const update = () => resize(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const layout = iconLayout(state.rows, width, query ? undefined : points);
  const move = (id: string, x: number, y: number) => {
    if (query) return;
    const next = moveIcon(layout, id, x, y);
    save(next);
    saved.set(folderId, next);
    props.onArrange?.(folderPositions(state.rows, next), nav.folder);
  };
  return { pane, layout, move };
};

const ignoreShortcut = (e: KeyboardEvent) =>
  e.defaultPrevented ||
  e.target instanceof HTMLInputElement ||
  !e.currentTarget.contains(e.target as Node);
const folderKey = (e: KeyboardEvent, nav: FinderNav) => {
  if (ignoreShortcut(e)) return;
  const command = e.getModifierState("Meta") || e.getModifierState("Control");
  if (e.key === "Backspace" || (command && e.key === "ArrowUp")) nav.navigate("up");
  else if (command && e.key === "[") nav.navigate("back");
  else if (command && e.key === "]") nav.navigate("forward");
  else return;
  e.preventDefault();
};

const SidePanel = ({ inputs, state }: { inputs: WindowProps; state: EntryState }) => {
  const { props, nav, title } = inputs;
  const agent = state.current?.agent ?? nav.folder;
  return (
    <div className="hidden h-full min-h-0 w-[220px] shrink-0 border-0 border-l border-solid border-border @min-[800px]/finder:block">
      {agent ? (
        <FinderPreview agent={agent} file={state.current?.file} />
      ) : (
        <RunInfo
          agents={props.agents}
          total={state.rows.length}
          title={title}
          subtitle={props.subtitle}
        />
      )}
    </div>
  );
};

const ItemsPane = ({ inputs, state }: { inputs: WindowProps; state: EntryState }) => {
  const { icons, query, props, nav, title } = inputs;
  const { pane, layout, move } = useCanvas(inputs, state);
  const shortcuts = (event: KeyboardEvent) => folderKey(event, nav);
  const ctx = { state, layout, icons, move, shortcuts };
  const contents = state.rows.map((entry) => (
    <FinderItem key={entry.key} ctx={ctx} entry={entry} mutable={!!props.onAction} />
  ));
  const name = nav.folder?.name ?? title;
  return (
    <div
      ref={pane}
      className="@container/files relative h-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"
      onPointerDown={(event) => {
        if (!(event.target as Element).closest("[data-finder-entry]")) state.select(undefined);
      }}
    >
      {state.rows.length === 0 ? (
        <div className="grid h-full place-items-center p-5 text-muted-foreground">
          <span className="max-w-full truncate">{query ? "没有匹配的项目" : "此文件夹为空"}</span>
        </div>
      ) : icons ? (
        <div
          data-finder-items=""
          role={"listbox" as const}
          aria-label={name}
          className="relative min-h-full"
        >
          {contents}
        </div>
      ) : (
        <div className="px-2">
          <table
            role={"treegrid" as const}
            data-finder-items=""
            aria-label={name}
            className="block w-full border-collapse font-sans text-xs"
          >
            <thead className="block">
              <ColumnNames />
            </thead>
            <tbody className="block">{contents}</tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const FinderWindow = (inputs: WindowProps) => {
  const { props, title, nav, icons, switchView, query, search } = inputs;
  const state = useEntries(inputs);
  const { inspection, rows } = state;
  const inspected = inspection && rows.find((row) => row.key === inspection.key);
  const running = rows.filter(
    (row) => !row.depth && !row.file && row.agent.status === "running",
  ).length;
  return (
    <>
      <FinderToolbar
        nav={nav}
        title={title}
        icons={icons}
        subtitle={props.subtitle}
        switchView={switchView}
        query={query}
        search={(value) => {
          state.select(undefined);
          search(value);
        }}
      />
      <div className="flex h-[362px] min-w-0">
        <ItemsPane inputs={inputs} state={state} />
        <SidePanel inputs={inputs} state={state} />
      </div>
      <FinderFooter
        nav={nav}
        title={title}
        total={rows.filter((row) => !row.depth).length}
        running={running}
      />
      {inspection && inspected && (
        <FinderInspector
          entry={inspected}
          quick={inspection.quick}
          close={() => state.inspect(undefined)}
          returnTo={state.returnTo}
        />
      )}
      <output aria-live="polite" className="sr-only">
        {state.notice}
      </output>
    </>
  );
};

const useFolderNav = (agents: readonly FinderAgent[], onSelect: AgentFinderProps["onSelect"]) => {
  const pendingFocus = useRef(false);
  const restore = () => {
    const pending = pendingFocus.current;
    pendingFocus.current = false;
    return pending;
  };
  const [query, search] = useState("");
  const navigation = useFinderNavigation(agents);
  const folderId = JSON.stringify(navigation.path.map((agent) => agent.id));
  const clear = () => {
    pendingFocus.current = true;
    search("");
    onSelect?.(null);
  };
  const nav = {
    ...navigation,
    enter: (ids: string[]) => {
      clear();
      navigation.enter(ids);
    },
    navigate: (target: Parameters<FinderNav["navigate"]>[0]) => {
      clear();
      navigation.navigate(target);
    },
  };
  return { nav, query, search, folderId, restore };
};
export const AgentFinder = ({
  title = "智能体",
  subtitle,
  agents,
  defaultView = "icons",
  onSelect,
  onOpen,
  onOpenFile,
  onAction,
  onArrange,
  className,
  ...rest
}: AgentFinderProps) => {
  const [icons, switchView] = useState(defaultView === "icons");
  const [saved] = useState<Arrangements>(() => new Map());
  const { nav, query, search, folderId, restore } = useFolderNav(agents, onSelect);
  const props = { agents, subtitle, onSelect, onOpen, onOpenFile, onAction, onArrange };
  return (
    <div
      data-slot="agent-finder"
      className={cn("relative", agentFinderVariants, finderSelection, className)}
      {...rest}
    >
      <FinderWindow
        key={folderId}
        restore={restore}
        props={props}
        title={title}
        nav={nav}
        icons={icons}
        switchView={switchView}
        saved={saved}
        query={query}
        search={search}
        folderId={folderId}
      />
      <style>{finderMotion}</style>
    </div>
  );
};
