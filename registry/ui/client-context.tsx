// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { FileType, getFileType } from "@/components/ui/file-type";
import { cn } from "@/lib/utils";
import {
  Check,
  ChevronDown,
  ChevronsUpDown,
  FileText,
  Filter,
  Folder,
  MessageSquare,
  MessageSquarePlus,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ChangeEvent,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export const CLIENT_CONTEXT_MARK_TONES: Record<ClientContextMarkTone, string> = {
  signal: "bg-signal text-white",
  amber: "bg-warning text-white",
  emerald: "bg-success text-white",
  violet: "bg-(--ui-palette-purple) text-white",
  rose: "bg-(--ui-palette-pink) text-white",
  neutral: "bg-primary text-primary-foreground",
};

export const CLIENT_CONTEXT_SPARK_STROKE: Record<ClientContextMarkTone, string> = {
  signal: "var(--ui-signal)",
  amber: "var(--ui-palette-orange)",
  emerald: "var(--ui-palette-green)",
  violet: "var(--ui-palette-purple)",
  rose: "var(--ui-palette-pink)",
  neutral: "var(--ui-muted-foreground)",
};

export const clientContextRootClass = (variant: ClientContextStyleVariant) =>
  cn(
    "@container relative box-border flex w-full min-w-0 flex-col gap-3 rounded-2xl text-sm text-foreground antialiased",
    variant === "classic"
      ? "bg-card p-5 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-2px_rgba(0,0,0,0.06)]"
      : "bg-transparent p-1",
  );

export const clientContextKpiCardClass = (
  variant: ClientContextStyleVariant,
  focused: boolean,
  dimmed: boolean,
) =>
  cn(
    "group/kpi relative box-border flex min-h-[82px] w-full cursor-pointer appearance-none flex-col justify-between gap-2 rounded-xl border-0 bg-card px-3.5 py-3 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    variant === "classic"
      ? "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] hover:shadow-[0_0_0_0.5px_var(--ui-border),0_3px_10px_-2px_rgba(0,0,0,0.08)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/20",
    focused && "shadow-[0_0_0_1px_var(--ui-signal)]",
    dimmed && "opacity-45 hover:opacity-80",
  );

export const clientContextPanelClass = (variant: ClientContextStyleVariant) =>
  cn(
    "box-border flex min-w-0 flex-col rounded-2xl bg-card",
    variant === "classic"
      ? "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const clientContextActionBtnClass =
  "box-border inline-flex h-7.5 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const clientContextPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const clientContextDeltaBadgeClass = (delta: number) =>
  cn(
    "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums",
    delta > 0 && "bg-success/12 text-success",
    delta < 0 && "bg-destructive/12 text-destructive",
    delta === 0 && "bg-secondary text-muted-foreground",
  );

export const clientContextSwitchTrackClass = (checked: boolean) =>
  cn(
    "relative box-border inline-flex h-[18px] w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    checked ? "bg-signal" : "bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const clientContextSwitchThumbClass = (checked: boolean) =>
  cn(
    "pointer-events-none block size-3.5 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
    checked ? "translate-x-3.5" : "translate-x-0",
  );
export type ClientContextStyleVariant = "clean" | "classic";
export type ClientContextTab = "context" | "reports" | "financials" | "settings";
export type ClientContextEntryKind = "note" | "report" | "files" | "integration";
export type ClientContextEntryFilter = "all" | ClientContextEntryKind;
export type ClientContextMarkTone = "signal" | "amber" | "emerald" | "violet" | "rose" | "neutral";

export type ClientContextSettingKey =
  "useInAiAnswers" | "dailyDigest" | "shareReports" | "integrationConnected";

export interface ClientContextFile {
  id: string;
  name: string;
  kind?: "pdf" | "xlsx" | "csv" | "doc" | "other";
  size?: string;
}

export interface ClientContextKpi {
  id: string;
  label: string;
  value: string;
  previousLabel?: string;
  deltaPercent?: number;
  series: readonly number[];
  tone?: ClientContextMarkTone;
}

export interface ClientContextReport {
  id: string;
  title: string;
  updatedAt: string;
  summary: string;
  metrics?: readonly { label: string; value: string }[];
}

export interface ClientContextEntry {
  id: string;
  kind: ClientContextEntryKind;
  author?: string;
  authorInitials?: string;
  timestamp: string;
  text?: string;
  reportTitle?: string;
  files?: readonly ClientContextFile[];
  app?: string;
  connected?: boolean;
}

export interface ClientContextSettings {
  integrationApp?: string;
  integrationDescription?: string;
  integrationConnected?: boolean;
  useInAiAnswers?: boolean;
  dailyDigest?: boolean;
  shareReports?: boolean;
}

export interface ClientContextClient {
  id: string;
  name: string;
  meta: string;
  mark: string;
  markTone?: ClientContextMarkTone;
  syncedLabel?: string;
  kpis: readonly ClientContextKpi[];
  reports: readonly ClientContextReport[];
  context: readonly ClientContextEntry[];
  settings?: ClientContextSettings;
}

export interface ClientContextAuthor {
  name: string;
  initials?: string;
  avatar?: string;
}

export interface ClientContextData {
  clients: readonly ClientContextClient[];
  activeClientId?: string;
  me?: ClientContextAuthor;
}

export interface ClientContextLabels extends DataStateLabels {
  regionLabel: string;
  syncedFallback: string;
  syncingLabel: string;
  syncedJustNow: string;
  switchClient: string;
  clientMenuLabel: string;
  newClientPlaceholder: string;
  addClientAction: string;
  tabListLabel: string;
  tabContext: string;
  tabReports: string;
  tabFinancials: string;
  tabSettings: string;
  searchLabel: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  filterLabel: string;
  filterAll: string;
  filterNotes: string;
  filterFiles: string;
  filterReports: string;
  filterIntegrations: string;
  composerLabel: string;
  composerPlaceholder: string;
  attachFileLabel: string;
  addContextAction: string;
  mentionMenuLabel: string;
  removeEntryLabel: string;
  actionAddedContext: string;
  actionGeneratedReport: string;
  actionAddedFiles: string;
  actionConnectedApp: string;
  justNowLabel: string;
  emptyFilterSummary: (query: string) => string;
  showEverythingAction: string;
  emptyTimelineHint: string;
  mentionInContextAction: string;
  regenerateAction: string;
  regeneratedHint: string;
  emptyReportsHint: string;
  previousPeriodPrefix: string;
  integrationHeading: string;
  disconnectAction: string;
  reconnectAction: string;
  preferencesHeading: string;
  settingAiAnswersTitle: string;
  settingAiAnswersDesc: string;
  settingDailyDigestTitle: string;
  settingDailyDigestDesc: string;
  settingShareReportsTitle: string;
  settingShareReportsDesc: string;
}

export interface ClientContextBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: ClientContextStyleVariant;
  clientId?: string;
  defaultClientId?: string;
  activeTab?: ClientContextTab;
  defaultTab?: ClientContextTab;
  labels?: Partial<ClientContextLabels>;
  onClientChange?: (clientId: string) => void;
  onCreateClient?: (name: string) => void;
  onSync?: (clientId: string) => void;
  onAddContext?: (clientId: string, text: string, files: readonly ClientContextFile[]) => void;
  onRemoveContext?: (clientId: string, entryId: string) => void;
  onRegenerateReport?: (clientId: string, reportId: string) => void;
  onToggleSetting?: (clientId: string, key: ClientContextSettingKey, value: boolean) => void;
}

export type ClientContextProps<TSource = ClientContextData> = ClientContextBaseProps &
  DataSourceProps<ClientContextData, TSource>;
export const DEFAULT_CLIENT_CONTEXT_LABELS: ClientContextLabels = {
  loading: "正在加载客户上下文…",
  empty: "暂无客户数据",
  error: "客户上下文加载失败",
  retry: "重试",
  regionLabel: "客户上下文工作区",
  syncedFallback: "已同步",
  syncingLabel: "同步中…",
  syncedJustNow: "已同步 · 刚刚",
  switchClient: "切换客户",
  clientMenuLabel: "选择或新建客户",
  newClientPlaceholder: "输入客户名称",
  addClientAction: "添加",
  tabListLabel: "客户工作区视图",
  tabContext: "上下文",
  tabReports: "报告",
  tabFinancials: "财务",
  tabSettings: "设置",
  searchLabel: "搜索上下文",
  searchPlaceholder: "搜索",
  clearSearchLabel: "清空搜索",
  filterLabel: "筛选类型",
  filterAll: "全部",
  filterNotes: "笔记",
  filterFiles: "文件",
  filterReports: "报告",
  filterIntegrations: "集成",
  composerLabel: "添加客户上下文",
  composerPlaceholder: "添加目标、需求或决策 — 输入 @ 可提及报告",
  attachFileLabel: "附加文件",
  addContextAction: "添加上下文",
  mentionMenuLabel: "提及报告",
  removeEntryLabel: "移除条目",
  actionAddedContext: "添加了上下文",
  actionGeneratedReport: "生成了报告",
  actionAddedFiles: "上传了文件",
  actionConnectedApp: "已连接",
  justNowLabel: "刚刚",
  emptyFilterSummary: (query) => `未找到与「${query}」匹配的记录。`,
  showEverythingAction: "显示全部",
  emptyTimelineHint: "暂无上下文记录，可在上方添加首条客户备注或附件。",
  mentionInContextAction: "在上下文中提及",
  regenerateAction: "重新生成",
  regeneratedHint: "已刷新摘要",
  emptyReportsHint: "当前客户暂无已生成报告。",
  previousPeriodPrefix: "上月",
  integrationHeading: "外部数据源集成",
  disconnectAction: "断开连接",
  reconnectAction: "重新连接",
  preferencesHeading: "协作与 AI 偏好",
  settingAiAnswersTitle: "在 AI 回答中使用客户上下文",
  settingAiAnswersDesc: "自动将该客户的笔记、报告摘要与核心财务口径注入智能体回复。",
  settingDailyDigestTitle: "每日摘要推送",
  settingDailyDigestDesc: "每日上午汇总客户新增上下文与指标异动并发送至负责人。",
  settingShareReportsTitle: "向客户共享报告",
  settingShareReportsDesc: "允许客户侧干系人在只读门户查看已发布的月度与季度报告。",
};

const MARK_TONE_CYCLE: readonly ClientContextMarkTone[] = [
  "signal",
  "amber",
  "emerald",
  "violet",
  "rose",
];

const pickClientMarkTone = (seed: string): ClientContextMarkTone => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return MARK_TONE_CYCLE[Math.abs(hash) % MARK_TONE_CYCLE.length] ?? "signal";
};

const normalizeClientContextData = (
  data: ClientContextData | null | undefined,
): ClientContextData => ({
  clients: data?.clients ?? [],
  activeClientId: data?.activeClientId,
  me: data?.me ?? { name: "林澈", initials: "LC" },
});

const isClientContextEmpty = (data: ClientContextData): boolean => data.clients.length === 0;

const computeSparklineGeometry = (
  series: readonly number[],
  width = 58,
  height = 22,
): { path: string; endX: number; endY: number } => {
  if (series.length === 0) return { path: "", endX: 0, endY: height / 2 };
  const pad = 2.5;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const usableW = width - pad * 2;
  const usableH = height - pad * 2;
  const step = series.length > 1 ? usableW / (series.length - 1) : 0;
  const points = series.map((val, idx) => ({
    x: pad + idx * step,
    y: pad + (1 - (val - min) / span) * usableH,
  }));
  const path = points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const last = points[points.length - 1] ?? { x: pad, y: height / 2 };
  return { path, endX: last.x, endY: last.y };
};

interface ParsedContextSegment {
  type: "text" | "mention";
  value: string;
}

const matchReportTitleAt = (
  text: string,
  cursor: number,
  sortedTitles: readonly string[],
): string | undefined => {
  if (text[cursor] !== "@") return undefined;
  const rest = text.slice(cursor + 1);
  return sortedTitles.find((title) => rest.startsWith(title));
};

const sortByLengthDesc = (titles: readonly string[]): string[] => {
  const result: string[] = [];
  for (const title of titles) {
    if (!title) continue;
    const pos = result.findIndex((item) => title.length > item.length);
    if (pos === -1) result.push(title);
    else result.splice(pos, 0, title);
  }
  return result;
};

const parseContextMentions = (
  text: string,
  reportTitles: readonly string[],
): ParsedContextSegment[] => {
  if (!text) return [];
  const sortedTitles = sortByLengthDesc(reportTitles);
  if (sortedTitles.length === 0) return [{ type: "text", value: text }];

  const segments: ParsedContextSegment[] = [];
  let cursor = 0;
  let buffer = "";

  while (cursor < text.length) {
    const matched = matchReportTitleAt(text, cursor, sortedTitles);
    if (matched) {
      if (buffer) segments.push({ type: "text", value: buffer });
      buffer = "";
      segments.push({ type: "mention", value: matched });
      cursor += 1 + matched.length;
      continue;
    }
    buffer += text[cursor];
    cursor += 1;
  }
  if (buffer) segments.push({ type: "text", value: buffer });
  return segments;
};

const filterContextEntries = (
  entries: readonly ClientContextEntry[],
  query: string,
  filter: ClientContextEntryFilter,
): ClientContextEntry[] => {
  const normalized = query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (filter !== "all" && entry.kind !== filter) return false;
    if (!normalized) return true;
    const haystack = [
      entry.author ?? "",
      entry.text ?? "",
      entry.reportTitle ?? "",
      entry.app ?? "",
      ...(entry.files?.map((file) => file.name) ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
};

const formatDeltaPercent = (delta: number): string => {
  const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
  return `${sign}${Math.abs(delta).toFixed(1)}%`;
};

const inferContextFileKind = (name: string): ClientContextFile["kind"] => {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "pdf";
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "xlsx";
  if (lower.endsWith(".csv")) return "csv";
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) return "doc";
  return "other";
};

const createBlankClient = (name: string, seq: number): ClientContextClient => {
  const trimmed = name.trim();
  return {
    id: `client-local-${seq}`,
    name: trimmed,
    meta: `${trimmed} · CNY · 新建客户工作区`,
    mark: trimmed.charAt(0).toUpperCase() || "C",
    markTone: pickClientMarkTone(trimmed),
    syncedLabel: "已同步 · 刚刚",
    kpis: [
      { id: "mrr", label: "月经常性收入", value: "¥0", deltaPercent: 0, series: [0, 0, 0] },
      { id: "cash", label: "账面现金", value: "¥0", deltaPercent: 0, series: [0, 0, 0] },
    ],
    reports: [],
    context: [],
    settings: {
      integrationApp: "Stripe",
      integrationDescription: "每小时自动同步营收与结算流水",
      integrationConnected: false,
      useInAiAnswers: true,
      dailyDigest: false,
      shareReports: false,
    },
  };
};
interface ClientContextHeaderProps {
  client: ClientContextClient;
  clients: readonly ClientContextClient[];
  variant: ClientContextStyleVariant;
  syncState: "idle" | "syncing" | "just-now";
  labels: ClientContextLabels;
  onSync: () => void;
  onSelectClient: (clientId: string) => void;
  onCreateClient: (name: string) => void;
}

const useDismissOnOutside = (
  open: boolean,
  ref: RefObject<HTMLElement | null>,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, ref, onClose]);
};

const ClientMarkBadge = ({
  client,
  size = "md",
}: {
  client: Pick<ClientContextClient, "mark" | "markTone">;
  size?: "sm" | "md";
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex shrink-0 items-center justify-center font-semibold select-none",
      size === "md" ? "size-9 rounded-[10px] text-sm" : "size-5 rounded-[5px] text-[10px]",
      CLIENT_CONTEXT_MARK_TONES[client.markTone ?? "signal"],
    )}
  >
    {client.mark}
  </span>
);

const ClientCreateInlineForm = ({
  labels,
  onCreate,
}: {
  labels: ClientContextLabels;
  onCreate: (name: string) => void;
}) => {
  const [newName, setNewName] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setNewName("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-1.5 flex items-center gap-1.5 border-t border-border/50 pt-1.5"
    >
      <input
        type="text"
        aria-label={labels.newClientPlaceholder}
        placeholder={labels.newClientPlaceholder}
        value={newName}
        onChange={(event) => setNewName(event.target.value)}
        className="box-border h-7 min-w-0 flex-1 rounded-md border-0 bg-secondary/45 px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      <button type="submit" disabled={!newName.trim()} className={clientContextPrimaryBtnClass}>
        <Plus className="size-3" aria-hidden="true" />
        {labels.addClientAction}
      </button>
    </form>
  );
};

const ClientSwitcherOption = ({
  item,
  selected,
  onSelect,
}: {
  item: ClientContextClient;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={selected}
    onClick={onSelect}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2 py-1.5 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      selected
        ? "bg-secondary/80 font-medium text-foreground"
        : "bg-transparent text-foreground hover:bg-secondary/50",
    )}
  >
    <span className="flex min-w-0 items-center gap-2">
      <ClientMarkBadge client={item} size="sm" />
      <span className="truncate">{item.name}</span>
    </span>
    {selected && <Check className="size-3.5 shrink-0 text-signal" aria-hidden="true" />}
  </button>
);

const ClientSwitcherMenu = ({
  clients,
  activeClientId,
  labels,
  onSelect,
  onCreate,
  onClose,
}: {
  clients: readonly ClientContextClient[];
  activeClientId: string;
  labels: ClientContextLabels;
  onSelect: (clientId: string) => void;
  onCreate: (name: string) => void;
  onClose: () => void;
}) => (
  <div
    data-slot="client-context-switcher-popover"
    className="absolute top-full right-0 z-(--ui-z-popover) mt-1.5 w-64 rounded-xl bg-popover p-1.5 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_-6px_rgba(0,0,0,0.12)]"
  >
    <div role="menu" aria-label={labels.clientMenuLabel} className="flex flex-col gap-0.5">
      {clients.map((item) => (
        <ClientSwitcherOption
          key={item.id}
          item={item}
          selected={item.id === activeClientId}
          onSelect={() => {
            onSelect(item.id);
            onClose();
          }}
        />
      ))}
    </div>
    <ClientCreateInlineForm
      labels={labels}
      onCreate={(name) => {
        onCreate(name);
        onClose();
      }}
    />
  </div>
);

const SyncStatusButton = ({
  variant,
  syncState,
  syncedLabel,
  labels,
  onSync,
}: {
  variant: ClientContextStyleVariant;
  syncState: "idle" | "syncing" | "just-now";
  syncedLabel?: string;
  labels: ClientContextLabels;
  onSync: () => void;
}) => {
  const text =
    syncState === "syncing"
      ? labels.syncingLabel
      : syncState === "just-now"
        ? labels.syncedJustNow
        : (syncedLabel ?? labels.syncedFallback);

  return (
    <button
      type="button"
      onClick={onSync}
      disabled={syncState === "syncing"}
      className={cn(clientContextActionBtnClass, "text-muted-foreground hover:text-foreground")}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-1.5 rounded-full",
          variant === "classic" || syncState === "just-now"
            ? "bg-success"
            : "bg-muted-foreground/50",
        )}
      />
      <span className="tabular-nums">{text}</span>
      <RefreshCw
        className={cn(
          "size-3",
          syncState === "syncing" && "animate-spin motion-reduce:animate-none",
        )}
        aria-hidden="true"
      />
    </button>
  );
};

const ClientIdentityTitle = ({ client }: { client: ClientContextClient }) => {
  const headingId = useId();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ClientMarkBadge client={client} size="md" />
      <div className="min-w-0">
        <h2
          id={headingId}
          className="m-0 truncate text-[17px] leading-snug font-semibold tracking-[-0.02em] text-foreground"
        >
          {client.name}
        </h2>
        <p className="m-0 truncate text-xs text-muted-foreground">{client.meta}</p>
      </div>
    </div>
  );
};

const ClientContextHeader = (props: ClientContextHeaderProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useDismissOnOutside(menuOpen, menuRef, () => setMenuOpen(false));

  return (
    <header
      data-slot="client-context-header"
      className="flex flex-wrap items-center justify-between gap-3 px-0.5"
    >
      <ClientIdentityTitle client={props.client} />
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <SyncStatusButton
          variant={props.variant}
          syncState={props.syncState}
          syncedLabel={props.client.syncedLabel}
          labels={props.labels}
          onSync={props.onSync}
        />
        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className={clientContextActionBtnClass}
          >
            <span>{props.labels.switchClient}</span>
            <ChevronsUpDown className="size-3 text-muted-foreground" aria-hidden="true" />
          </button>
          {menuOpen && (
            <ClientSwitcherMenu
              clients={props.clients}
              activeClientId={props.client.id}
              labels={props.labels}
              onSelect={props.onSelectClient}
              onCreate={props.onCreateClient}
              onClose={() => setMenuOpen(false)}
            />
          )}
        </div>
      </div>
    </header>
  );
};
const SPARK_STROKE_PROPS = {
  fill: "none",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const ClientContextSparkline = ({
  kpi,
  variant,
  width = 58,
  height = 22,
  animate = false,
}: {
  kpi: Pick<ClientContextKpi, "series" | "tone">;
  variant: ClientContextStyleVariant;
  width?: number;
  height?: number;
  animate?: boolean;
}) => {
  const reduced = useReducedMotion();
  const geo = computeSparklineGeometry(kpi.series, width, height);
  const stroke =
    variant === "classic" ? CLIENT_CONTEXT_SPARK_STROKE[kpi.tone ?? "signal"] : "var(--ui-signal)";
  if (!geo.path) return null;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      {animate && !reduced ? (
        <motion.path
          {...SPARK_STROKE_PROPS}
          d={geo.path}
          stroke={stroke}
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : (
        <path {...SPARK_STROKE_PROPS} d={geo.path} stroke={stroke} />
      )}
      <circle cx={geo.endX} cy={geo.endY} r={2.2} fill={stroke} />
    </svg>
  );
};

interface ClientContextKpiGridProps {
  clientId: string;
  kpis: readonly ClientContextKpi[];
  variant: ClientContextStyleVariant;
  focusedKpiId: string | null;
  onToggleFocus: (kpiId: string) => void;
}

const ClientContextKpiGrid = ({
  clientId,
  kpis,
  variant,
  focusedKpiId,
  onToggleFocus,
}: ClientContextKpiGridProps) => {
  const reduced = useReducedMotion();
  if (kpis.length === 0) return null;

  return (
    <div data-slot="client-context-kpis" className="grid grid-cols-2 gap-2.5 @[680px]:grid-cols-4">
      {kpis.map((kpi, index) => {
        const focused = focusedKpiId === kpi.id;
        const dimmed = focusedKpiId !== null && !focused;
        return (
          <motion.button
            key={`${clientId}-${kpi.id}`}
            type="button"
            aria-pressed={focused}
            data-slot="client-context-kpi-card"
            data-kpi-id={kpi.id}
            onClick={() => onToggleFocus(kpi.id)}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: dimmed ? 0.45 : 1, y: 0 }}
            transition={{
              duration: reduced ? 0 : 0.24,
              delay: reduced ? 0 : index * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={clientContextKpiCardClass(variant, focused, dimmed)}
          >
            <span className="truncate text-xs font-medium text-muted-foreground">{kpi.label}</span>
            <span className="flex w-full items-end justify-between gap-2">
              <span className="font-mono text-[19px] leading-none font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                {kpi.value}
              </span>
              <ClientContextSparkline kpi={kpi} variant={variant} animate />
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};
const AuthorAvatarChip = ({ initials, name }: { initials?: string; name?: string }) => (
  <span
    aria-hidden="true"
    className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[10px] font-semibold text-foreground"
  >
    {initials ?? (name?.trim().charAt(0).toUpperCase() || "U")}
  </span>
);

const MentionSuggestionMenu = ({
  reports,
  labels,
  onPick,
}: {
  reports: readonly ClientContextReport[];
  labels: ClientContextLabels;
  onPick: (title: string) => void;
}) => (
  <div
    role="menu"
    aria-label={labels.mentionMenuLabel}
    className="absolute bottom-full left-0 z-(--ui-z-popover) mb-1.5 w-60 rounded-xl bg-popover p-1 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_20px_-6px_rgba(0,0,0,0.12)]"
  >
    {reports.map((report) => (
      <button
        key={report.id}
        type="button"
        role="menuitem"
        onClick={() => onPick(report.title)}
        className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <FileText className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="truncate font-medium">{report.title}</span>
      </button>
    ))}
  </div>
);

const AttachedFilesStrip = ({
  files,
  removeLabel,
  onRemove,
}: {
  files: readonly ClientContextFile[];
  removeLabel: string;
  onRemove: (fileId: string) => void;
}) => {
  if (files.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {files.map((file) => (
        <span
          key={file.id}
          className="inline-flex items-center gap-1 rounded-md bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-foreground"
        >
          <span className="max-w-[160px] truncate">{file.name}</span>
          <button
            type="button"
            aria-label={`${removeLabel} ${file.name}`}
            onClick={() => onRemove(file.id)}
            className="inline-flex size-3.5 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground"
          >
            <X className="size-2.5" aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
};

const FileAttachControl = ({
  label,
  onPickFiles,
}: {
  label: string;
  onPickFiles: (files: readonly ClientContextFile[]) => void;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(event.target.files ?? []);
    if (list.length === 0) return;
    onPickFiles(
      list.map((file) => {
        seqRef.current += 1;
        return {
          id: `attach-${seqRef.current}`,
          name: file.name,
          kind: inferContextFileKind(file.name),
        };
      }),
    );
    event.target.value = "";
  };

  return (
    <div className="flex items-center gap-1">
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={handleFileChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        type="button"
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        className="box-border inline-flex size-6.5 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <Paperclip className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

const ComposerFooterBar = ({
  canSubmit,
  labels,
  onPickFiles,
  onSubmit,
}: {
  canSubmit: boolean;
  labels: ClientContextLabels;
  onPickFiles: (files: readonly ClientContextFile[]) => void;
  onSubmit: () => void;
}) => (
  <div className="mt-2 flex items-center justify-between gap-2">
    <FileAttachControl label={labels.attachFileLabel} onPickFiles={onPickFiles} />
    <div className="flex items-center gap-2">
      <span className="hidden items-center gap-1 text-[10.5px] text-muted-foreground @[520px]:inline-flex">
        <kbd className="rounded bg-secondary px-1 py-0.5 font-mono text-[10px]">⌘</kbd>
        <kbd className="rounded bg-secondary px-1 py-0.5 font-mono text-[10px]">Enter</kbd>
      </span>
      <button
        type="button"
        disabled={!canSubmit}
        onClick={onSubmit}
        className={clientContextPrimaryBtnClass}
      >
        {labels.addContextAction}
      </button>
    </div>
  </div>
);

interface ClientContextComposerProps {
  me: ClientContextAuthor;
  draft: string;
  attachedFiles: readonly ClientContextFile[];
  reports: readonly ClientContextReport[];
  labels: ClientContextLabels;
  onDraftChange: (next: string) => void;
  onAttachFiles: (files: readonly ClientContextFile[]) => void;
  onRemoveAttachedFile: (fileId: string) => void;
  onSubmit: () => void;
}

const buildComposerKeyHandler =
  (
    mentionActive: boolean,
    canSubmit: boolean,
    firstReportTitle: string | undefined,
    insertMention: (title: string) => void,
    onSubmit: () => void,
  ) =>
  (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (mentionActive && firstReportTitle && (event.key === "Enter" || event.key === "Tab")) {
      event.preventDefault();
      insertMention(firstReportTitle);
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && canSubmit) {
      event.preventDefault();
      onSubmit();
    }
  };

const applyReportMention = (draft: string, title: string) =>
  `${draft.endsWith("@") ? draft.slice(0, -1) : draft}@${title} `;

const ClientContextComposer = (props: ClientContextComposerProps) => {
  const mentionActive = props.draft.endsWith("@") && props.reports.length > 0;
  const canSubmit = props.draft.trim().length > 0 || props.attachedFiles.length > 0;
  const insertMention = (title: string) =>
    props.onDraftChange(applyReportMention(props.draft, title));
  const handleKeyDown = buildComposerKeyHandler(
    mentionActive,
    canSubmit,
    props.reports[0]?.title,
    insertMention,
    props.onSubmit,
  );

  return (
    <div className="flex items-start gap-2.5 px-4 pt-3 pb-3">
      <div className="pt-1.5">
        <AuthorAvatarChip initials={props.me.initials} name={props.me.name} />
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col rounded-xl bg-card p-2.5 shadow-[0_0_0_0.5px_var(--ui-border)] focus-within:shadow-[0_0_0_1px_var(--ui-signal)]">
        {mentionActive && (
          <MentionSuggestionMenu
            reports={props.reports}
            labels={props.labels}
            onPick={insertMention}
          />
        )}
        <textarea
          rows={2}
          aria-label={props.labels.composerLabel}
          placeholder={props.labels.composerPlaceholder}
          value={props.draft}
          onChange={(event) => props.onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          className="box-border w-full resize-none border-0 bg-transparent p-0 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />
        <AttachedFilesStrip
          files={props.attachedFiles}
          removeLabel={props.labels.removeEntryLabel}
          onRemove={props.onRemoveAttachedFile}
        />
        <ComposerFooterBar
          canSubmit={canSubmit}
          labels={props.labels}
          onPickFiles={props.onAttachFiles}
          onSubmit={props.onSubmit}
        />
      </div>
    </div>
  );
};
const EntryKindBadge = ({ entry }: { entry: ClientContextEntry }) => {
  if (entry.kind === "integration") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-(--ui-palette-purple) text-[11px] font-semibold text-white"
      >
        {(entry.app ?? "A").charAt(0).toUpperCase()}
      </span>
    );
  }
  const Icon = entry.kind === "files" ? Folder : entry.kind === "report" ? FileText : MessageSquare;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <Icon className="size-3.5" />
    </span>
  );
};

const EntryFilesInline = ({ files }: { files: readonly ClientContextFile[] }) => (
  <span className="inline-flex flex-wrap items-center gap-1.5">
    {files.map((file) => {
      const ft = getFileType(file.name);
      return (
        <span
          key={file.id}
          className="inline-flex items-center gap-1 text-xs font-medium text-foreground underline decoration-border decoration-dashed underline-offset-4"
        >
          <FileType type={ft === "empty" ? (file.kind ?? "doc") : ft} size="sm" />
          <span>{file.name}</span>
        </span>
      );
    })}
  </span>
);

const EntryRichText = ({
  text,
  reportTitles,
  onSelectReport,
}: {
  text: string;
  reportTitles: readonly string[];
  onSelectReport: (title: string) => void;
}) => {
  const segments = parseContextMentions(text, reportTitles);
  return (
    <p className="m-0 text-[13px] leading-relaxed text-foreground">
      {segments.map((seg, idx) =>
        seg.type === "mention" ? (
          <button
            key={`${seg.value}-${idx}`}
            type="button"
            onClick={() => onSelectReport(seg.value)}
            className="mx-0.5 inline-flex cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 bg-info/12 px-1.5 py-0.5 align-baseline text-xs font-medium text-info transition-colors duration-(--ui-duration-fast) outline-none hover:bg-info/18 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <FileText className="size-3 shrink-0" aria-hidden="true" />
            <span>{seg.value}</span>
          </button>
        ) : (
          <span key={idx}>{seg.value}</span>
        ),
      )}
    </p>
  );
};

const EntryHeaderMeta = ({
  entry,
  labels,
  onSelectReport,
}: {
  entry: ClientContextEntry;
  labels: ClientContextLabels;
  onSelectReport: (title: string) => void;
}) => {
  if (entry.kind === "integration") {
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-muted-foreground">{labels.actionConnectedApp}</span>
        <span className="font-semibold text-foreground">{entry.app}</span>
        <span className="text-muted-foreground tabular-nums">{entry.timestamp}</span>
      </div>
    );
  }
  const verb =
    entry.kind === "report"
      ? labels.actionGeneratedReport
      : entry.kind === "files"
        ? labels.actionAddedFiles
        : labels.actionAddedContext;

  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <AuthorAvatarChip initials={entry.authorInitials} name={entry.author} />
      <span className="font-semibold text-foreground">{entry.author}</span>
      <span className="text-muted-foreground">{verb}</span>
      {entry.kind === "report" && entry.reportTitle && (
        <button
          type="button"
          onClick={() => onSelectReport(entry.reportTitle!)}
          className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-medium text-foreground underline decoration-border underline-offset-4 outline-none hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {entry.reportTitle}
        </button>
      )}
      {entry.kind === "files" && entry.files && entry.files.length > 0 && (
        <EntryFilesInline files={entry.files} />
      )}
      <span className="text-muted-foreground tabular-nums">{entry.timestamp}</span>
    </div>
  );
};

const TimelineEmptyState = ({
  query,
  hasFilter,
  labels,
  onResetFilters,
}: {
  query: string;
  hasFilter: boolean;
  labels: ClientContextLabels;
  onResetFilters: () => void;
}) => (
  <div className="px-4 py-8 text-center text-xs text-muted-foreground">
    {hasFilter ? (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span>{labels.emptyFilterSummary(query || labels.filterLabel)}</span>
        <button
          type="button"
          onClick={onResetFilters}
          className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-medium text-foreground underline underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {labels.showEverythingAction}
        </button>
      </div>
    ) : (
      <p className="m-0">{labels.emptyTimelineHint}</p>
    )}
  </div>
);

const TimelineItemBody = ({
  text,
  reportTitles,
  variant,
  onSelectReport,
}: {
  text?: string;
  reportTitles: readonly string[];
  variant: ClientContextStyleVariant;
  onSelectReport: (title: string) => void;
}) => {
  if (!text) return null;
  return (
    <div
      className={cn(
        variant === "classic" &&
          "rounded-xl bg-secondary/45 px-3 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      <EntryRichText text={text} reportTitles={reportTitles} onSelectReport={onSelectReport} />
    </div>
  );
};

const TimelineItemRow = ({
  entry,
  reportTitles,
  variant,
  reduced,
  labels,
  onSelectReport,
  onRemoveEntry,
}: {
  entry: ClientContextEntry;
  reportTitles: readonly string[];
  variant: ClientContextStyleVariant;
  reduced: boolean | null;
  labels: ClientContextLabels;
  onSelectReport: (title: string) => void;
  onRemoveEntry: (entryId: string) => void;
}) => (
  <motion.li
    layout={!reduced}
    initial={reduced ? false : { opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduced ? 0 : 0.2 }}
    className="group/entry relative flex items-start gap-2.5"
  >
    <div className="relative z-1 pt-0.5">
      <EntryKindBadge entry={entry} />
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex items-start justify-between gap-2">
        <EntryHeaderMeta entry={entry} labels={labels} onSelectReport={onSelectReport} />
        <button
          type="button"
          aria-label={labels.removeEntryLabel}
          onClick={() => onRemoveEntry(entry.id)}
          className="box-border inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) outline-none group-hover/entry:opacity-100 group-focus-within/entry:opacity-100 hover:bg-secondary hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      </div>
      <TimelineItemBody
        text={entry.text}
        reportTitles={reportTitles}
        variant={variant}
        onSelectReport={onSelectReport}
      />
    </div>
  </motion.li>
);

interface ClientContextTimelineProps {
  entries: readonly ClientContextEntry[];
  reportTitles: readonly string[];
  variant: ClientContextStyleVariant;
  query: string;
  hasFilter: boolean;
  labels: ClientContextLabels;
  onSelectReport: (title: string) => void;
  onRemoveEntry: (entryId: string) => void;
  onResetFilters: () => void;
}

const ClientContextTimeline = (props: ClientContextTimelineProps) => {
  const reduced = useReducedMotion();
  if (props.entries.length === 0) {
    return (
      <TimelineEmptyState
        query={props.query}
        hasFilter={props.hasFilter}
        labels={props.labels}
        onResetFilters={props.onResetFilters}
      />
    );
  }

  return (
    <ul
      data-slot="client-context-timeline"
      className={cn(
        "relative m-0 flex list-none flex-col gap-3.5 px-4 pt-1 pb-4",
        props.variant === "classic" &&
          "before:pointer-events-none before:absolute before:top-4 before:bottom-6 before:left-[27px] before:w-px before:bg-border/60",
      )}
    >
      <AnimatePresence initial={false}>
        {props.entries.map((entry) => (
          <TimelineItemRow
            key={entry.id}
            entry={entry}
            reportTitles={props.reportTitles}
            variant={props.variant}
            reduced={reduced}
            labels={props.labels}
            onSelectReport={props.onSelectReport}
            onRemoveEntry={props.onRemoveEntry}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
};
const ReportExpandedBody = ({
  summary,
  regenerated,
  labels,
  onMention,
  onRegenerate,
}: {
  summary: string;
  regenerated: boolean;
  labels: ClientContextLabels;
  onMention: () => void;
  onRegenerate: () => void;
}) => (
  <div className="mt-2 rounded-xl bg-secondary/40 p-3">
    <p className="m-0 text-xs leading-relaxed text-foreground">{summary}</p>
    <div className="mt-2.5 flex flex-wrap items-center gap-2">
      <button type="button" onClick={onMention} className={clientContextActionBtnClass}>
        <MessageSquarePlus className="size-3" aria-hidden="true" />
        {labels.mentionInContextAction}
      </button>
      <button type="button" onClick={onRegenerate} className={clientContextActionBtnClass}>
        <RefreshCw className="size-3" aria-hidden="true" />
        {regenerated ? labels.regeneratedHint : labels.regenerateAction}
      </button>
    </div>
  </div>
);

const ReportDisclosureRow = ({
  report,
  expanded,
  regenerated,
  labels,
  onToggle,
  onMention,
  onRegenerate,
}: {
  report: ClientContextReport;
  expanded: boolean;
  regenerated: boolean;
  labels: ClientContextLabels;
  onToggle: () => void;
  onMention: () => void;
  onRegenerate: () => void;
}) => (
  <div className="py-2.5">
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 bg-transparent px-1 py-1 text-left outline-none hover:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex min-w-0 items-center gap-2">
        <FileText className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="truncate text-[13px] font-medium text-foreground">{report.title}</span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {report.updatedAt}
        </span>
      </span>
      <ChevronDown
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          expanded && "rotate-180",
        )}
        aria-hidden="true"
      />
    </button>
    {expanded && (
      <ReportExpandedBody
        summary={report.summary}
        regenerated={regenerated}
        labels={labels}
        onMention={onMention}
        onRegenerate={onRegenerate}
      />
    )}
  </div>
);

const ClientContextReportsPanel = ({
  reports,
  expandedReportId,
  regeneratedId,
  labels,
  onToggleReport,
  onMentionReport,
  onRegenerateReport,
}: {
  reports: readonly ClientContextReport[];
  expandedReportId: string | null;
  regeneratedId: string | null;
  labels: ClientContextLabels;
  onToggleReport: (reportId: string) => void;
  onMentionReport: (title: string) => void;
  onRegenerateReport: (reportId: string) => void;
}) => {
  if (reports.length === 0) {
    return (
      <p className="m-0 px-4 py-8 text-center text-xs text-muted-foreground">
        {labels.emptyReportsHint}
      </p>
    );
  }

  return (
    <div data-slot="client-context-reports" className="divide-y divide-border/50 px-4 py-1">
      {reports.map((report) => (
        <ReportDisclosureRow
          key={report.id}
          report={report}
          expanded={expandedReportId === report.id}
          regenerated={regeneratedId === report.id}
          labels={labels}
          onToggle={() => onToggleReport(report.id)}
          onMention={() => onMentionReport(report.title)}
          onRegenerate={() => onRegenerateReport(report.id)}
        />
      ))}
    </div>
  );
};

const FinancialMetricRow = ({
  kpi,
  variant,
  focused,
  labels,
  onToggle,
}: {
  kpi: ClientContextKpi;
  variant: ClientContextStyleVariant;
  focused: boolean;
  labels: ClientContextLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-pressed={focused}
    onClick={onToggle}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 px-2 py-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      focused ? "bg-signal/[0.06]" : "bg-transparent hover:bg-secondary/35",
    )}
  >
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[13px] font-medium text-foreground">{kpi.label}</span>
      {kpi.previousLabel && (
        <span className="text-xs text-muted-foreground tabular-nums">
          {kpi.previousLabel.startsWith(labels.previousPeriodPrefix)
            ? kpi.previousLabel
            : `${labels.previousPeriodPrefix} ${kpi.previousLabel}`}
        </span>
      )}
    </span>
    <span className="flex shrink-0 items-center gap-3">
      <span className="hidden @[480px]:inline-flex">
        <ClientContextSparkline kpi={kpi} variant={variant} width={52} height={18} />
      </span>
      <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
        {kpi.value}
      </span>
      {kpi.deltaPercent !== undefined && (
        <span className={clientContextDeltaBadgeClass(kpi.deltaPercent)}>
          {formatDeltaPercent(kpi.deltaPercent)}
        </span>
      )}
    </span>
  </button>
);

const ClientContextFinancialsPanel = ({
  kpis,
  variant,
  focusedKpiId,
  labels,
  onToggleFocus,
}: {
  kpis: readonly ClientContextKpi[];
  variant: ClientContextStyleVariant;
  focusedKpiId: string | null;
  labels: ClientContextLabels;
  onToggleFocus: (kpiId: string) => void;
}) => (
  <div data-slot="client-context-financials" className="divide-y divide-border/50 px-4 py-1">
    {kpis.map((kpi) => (
      <FinancialMetricRow
        key={kpi.id}
        kpi={kpi}
        variant={variant}
        focused={focusedKpiId === kpi.id}
        labels={labels}
        onToggle={() => onToggleFocus(kpi.id)}
      />
    ))}
  </div>
);

const SettingsSwitchRow = ({
  title,
  desc,
  checked,
  onToggle,
}: {
  title: string;
  desc: string;
  checked: boolean;
  onToggle: () => void;
}) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div className="min-w-0">
      <p className="m-0 text-[13px] font-medium text-foreground">{title}</p>
      <p className="m-0 mt-0.5 text-xs text-muted-foreground">{desc}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-label={title}
      aria-checked={checked}
      onClick={onToggle}
      className={clientContextSwitchTrackClass(checked)}
    >
      <span className={clientContextSwitchThumbClass(checked)} aria-hidden="true" />
    </button>
  </div>
);

const IntegrationRow = ({
  settings,
  labels,
  onToggle,
}: {
  settings: Required<ClientContextSettings>;
  labels: ClientContextLabels;
  onToggle: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3 py-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--ui-palette-purple) text-xs font-semibold text-white"
      >
        {settings.integrationApp.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0">
        <p className="m-0 text-[13px] font-medium text-foreground">{settings.integrationApp}</p>
        <p className="m-0 text-xs text-muted-foreground">{settings.integrationDescription}</p>
      </div>
    </div>
    <button type="button" onClick={onToggle} className={clientContextActionBtnClass}>
      {settings.integrationConnected ? labels.disconnectAction : labels.reconnectAction}
    </button>
  </div>
);

const ClientContextSettingsPanel = ({
  settings,
  labels,
  onToggle,
}: {
  settings: Required<ClientContextSettings>;
  labels: ClientContextLabels;
  onToggle: (key: ClientContextSettingKey, value: boolean) => void;
}) => (
  <div data-slot="client-context-settings" className="divide-y divide-border/50 px-4 py-1">
    <IntegrationRow
      settings={settings}
      labels={labels}
      onToggle={() => onToggle("integrationConnected", !settings.integrationConnected)}
    />
    <SettingsSwitchRow
      title={labels.settingAiAnswersTitle}
      desc={labels.settingAiAnswersDesc}
      checked={settings.useInAiAnswers}
      onToggle={() => onToggle("useInAiAnswers", !settings.useInAiAnswers)}
    />
    <SettingsSwitchRow
      title={labels.settingDailyDigestTitle}
      desc={labels.settingDailyDigestDesc}
      checked={settings.dailyDigest}
      onToggle={() => onToggle("dailyDigest", !settings.dailyDigest)}
    />
    <SettingsSwitchRow
      title={labels.settingShareReportsTitle}
      desc={labels.settingShareReportsDesc}
      checked={settings.shareReports}
      onToggle={() => onToggle("shareReports", !settings.shareReports)}
    />
  </div>
);
const TAB_KEYS: readonly ClientContextTab[] = ["context", "reports", "financials", "settings"];

const getTabLabel = (tab: ClientContextTab, labels: ClientContextLabels): string => {
  if (tab === "context") return labels.tabContext;
  if (tab === "reports") return labels.tabReports;
  if (tab === "financials") return labels.tabFinancials;
  return labels.tabSettings;
};

const buildFilterOptions = (
  entries: readonly ClientContextEntry[],
  labels: ClientContextLabels,
): readonly { id: ClientContextEntryFilter; label: string; count: number }[] => [
  { id: "all", label: labels.filterAll, count: entries.length },
  { id: "note", label: labels.filterNotes, count: entries.filter((i) => i.kind === "note").length },
  {
    id: "files",
    label: labels.filterFiles,
    count: entries.filter((i) => i.kind === "files").length,
  },
  {
    id: "report",
    label: labels.filterReports,
    count: entries.filter((i) => i.kind === "report").length,
  },
  {
    id: "integration",
    label: labels.filterIntegrations,
    count: entries.filter((i) => i.kind === "integration").length,
  },
];

const FilterOptionsMenu = ({
  options,
  filter,
  labels,
  onSelect,
}: {
  options: readonly { id: ClientContextEntryFilter; label: string; count: number }[];
  filter: ClientContextEntryFilter;
  labels: ClientContextLabels;
  onSelect: (next: ClientContextEntryFilter) => void;
}) => (
  <div
    role="menu"
    aria-label={labels.filterLabel}
    className="absolute top-full right-0 z-(--ui-z-popover) mt-1.5 w-44 rounded-xl bg-popover p-1 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_20px_-6px_rgba(0,0,0,0.12)]"
  >
    {options.map((opt) => {
      const active = opt.id === filter;
      return (
        <button
          key={opt.id}
          type="button"
          role="menuitemradio"
          aria-checked={active}
          onClick={() => onSelect(opt.id)}
          className={cn(
            "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
            active
              ? "bg-secondary/80 font-medium text-foreground"
              : "bg-transparent text-foreground hover:bg-secondary/50",
          )}
        >
          <span>{opt.label}</span>
          <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            {opt.count}
            {active && <Check className="size-3 text-signal" aria-hidden="true" />}
          </span>
        </button>
      );
    })}
  </div>
);

const useCloseOnOutside = (
  open: boolean,
  boxRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, boxRef, onClose]);
};

const FilterDropdown = ({
  entries,
  filter,
  labels,
  onFilterChange,
}: {
  entries: readonly ClientContextEntry[];
  filter: ClientContextEntryFilter;
  labels: ClientContextLabels;
  onFilterChange: (next: ClientContextEntryFilter) => void;
}) => {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  useCloseOnOutside(open, boxRef, () => setOpen(false));

  const options = buildFilterOptions(entries, labels);
  const current = options.find((item) => item.id === filter) ?? options[0]!;

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        aria-label={`${labels.filterLabel}：${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={clientContextActionBtnClass}
      >
        <Filter className="size-3 text-muted-foreground" aria-hidden="true" />
        <span>{current.label}</span>
        <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
      </button>
      {open && (
        <FilterOptionsMenu
          options={options}
          filter={filter}
          labels={labels}
          onSelect={(next) => {
            onFilterChange(next);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
};

const ContextSearchControls = ({
  query,
  filter,
  entries,
  labels,
  onQueryChange,
  onFilterChange,
}: {
  query: string;
  filter: ClientContextEntryFilter;
  entries: readonly ClientContextEntry[];
  labels: ClientContextLabels;
  onQueryChange: (query: string) => void;
  onFilterChange: (filter: ClientContextEntryFilter) => void;
}) => (
  <div className="flex items-center gap-2">
    <div className="relative flex min-w-0 flex-1 items-center @[680px]:w-44 @[680px]:flex-initial">
      <Search
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        aria-label={labels.searchLabel}
        placeholder={labels.searchPlaceholder}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="box-border h-7.5 w-full rounded-lg border-0 bg-secondary/50 pr-7 pl-8 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      {query && (
        <button
          type="button"
          aria-label={labels.clearSearchLabel}
          onClick={() => onQueryChange("")}
          className="absolute right-1.5 inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </div>
    <FilterDropdown
      entries={entries}
      filter={filter}
      labels={labels}
      onFilterChange={onFilterChange}
    />
  </div>
);

interface ClientContextTabsBarProps {
  activeTab: ClientContextTab;
  query: string;
  filter: ClientContextEntryFilter;
  entries: readonly ClientContextEntry[];
  labels: ClientContextLabels;
  onTabChange: (tab: ClientContextTab) => void;
  onQueryChange: (query: string) => void;
  onFilterChange: (filter: ClientContextEntryFilter) => void;
}

const SegmentedTabList = ({
  activeTab,
  labels,
  onTabChange,
}: {
  activeTab: ClientContextTab;
  labels: ClientContextLabels;
  onTabChange: (tab: ClientContextTab) => void;
}) => {
  const pillId = useId();
  const reduced = useReducedMotion();
  return (
    <div
      role="tablist"
      aria-label={labels.tabListLabel}
      className="inline-flex w-full items-center gap-0.5 rounded-lg bg-secondary/70 p-0.5 @[680px]:w-auto"
    >
      {TAB_KEYS.map((tab) => {
        const active = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onTabChange(tab)}
            className={cn(
              "relative box-border inline-flex h-7 flex-1 cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent px-3 text-xs font-medium whitespace-nowrap transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring @[680px]:flex-initial",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId={`client-context-tab-${pillId}`}
                transition={
                  reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 38 }
                }
                aria-hidden="true"
                className="absolute inset-0 rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]"
              />
            )}
            <span className="relative z-1">{getTabLabel(tab, labels)}</span>
          </button>
        );
      })}
    </div>
  );
};

const ClientContextTabsBar = (props: ClientContextTabsBarProps) => (
  <div
    data-slot="client-context-tabs-bar"
    className="flex flex-col gap-2 border-b border-border/50 px-4 py-3 @[680px]:flex-row @[680px]:items-center @[680px]:justify-between"
  >
    <SegmentedTabList
      activeTab={props.activeTab}
      labels={props.labels}
      onTabChange={props.onTabChange}
    />
    {props.activeTab === "context" && (
      <ContextSearchControls
        query={props.query}
        filter={props.filter}
        entries={props.entries}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
        onFilterChange={props.onFilterChange}
      />
    )}
  </div>
);
const DEFAULT_SETTINGS: Required<ClientContextSettings> = {
  integrationApp: "Stripe",
  integrationDescription: "每小时自动同步营收与结算流水",
  integrationConnected: true,
  useInAiAnswers: true,
  dailyDigest: false,
  shareReports: false,
};

const useUiPanelState = (defaultTab: ClientContextTab) => {
  const [innerTab, setInnerTab] = useState<ClientContextTab>(defaultTab);
  const [focusedKpiId, setFocusedKpiId] = useState<string | null>(null);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);
  const [regeneratedId, setRegeneratedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ClientContextEntryFilter>("all");
  const [draft, setDraft] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<ClientContextFile[]>([]);
  return {
    innerTab,
    setInnerTab,
    focusedKpiId,
    setFocusedKpiId,
    expandedReportId,
    setExpandedReportId,
    regeneratedId,
    setRegeneratedId,
    query,
    setQuery,
    filter,
    setFilter,
    draft,
    setDraft,
    attachedFiles,
    setAttachedFiles,
  };
};

const useSyncStatus = () => {
  const [syncState, setSyncState] = useState<"idle" | "syncing" | "just-now">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const triggerSync = (callback?: () => void) => {
    setSyncState("syncing");
    callback?.();
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSyncState("just-now"), 550);
  };
  return { syncState, setSyncState, triggerSync };
};

const useClientMutations = (initialClientId: string) => {
  const [createdClients, setCreatedClients] = useState<ClientContextClient[]>([]);
  const [innerClientId, setInnerClientId] = useState(initialClientId);
  const [addedByClient, setAddedByClient] = useState<Record<string, ClientContextEntry[]>>({});
  const [removedIds, setRemovedIds] = useState<Record<string, boolean>>({});
  const [settingsByClient, setSettingsByClient] = useState<
    Record<string, Partial<ClientContextSettings>>
  >({});
  const seqRef = useRef(0);
  return {
    createdClients,
    setCreatedClients,
    innerClientId,
    setInnerClientId,
    addedByClient,
    setAddedByClient,
    removedIds,
    setRemovedIds,
    settingsByClient,
    setSettingsByClient,
    nextSeq: () => {
      seqRef.current += 1;
      return seqRef.current;
    },
  };
};

const buildEntryActions = <TSource,>(
  props: ClientContextProps<TSource>,
  activeClient: ClientContextClient | undefined,
  me: { name: string; initials?: string },
  justNowLabel: string,
  ui: ReturnType<typeof useUiPanelState>,
  mut: ReturnType<typeof useClientMutations>,
) => ({
  handleAddContext: () => {
    const trimmed = ui.draft.trim();
    if (!activeClient || (!trimmed && ui.attachedFiles.length === 0)) return;
    const entry: ClientContextEntry = {
      id: `ctx-local-${mut.nextSeq()}`,
      kind: trimmed ? "note" : "files",
      author: me.name,
      authorInitials: me.initials,
      timestamp: justNowLabel,
      text: trimmed || undefined,
      files: ui.attachedFiles.length > 0 ? [...ui.attachedFiles] : undefined,
    };
    mut.setAddedByClient((prev) => ({
      ...prev,
      [activeClient.id]: [entry, ...(prev[activeClient.id] ?? [])],
    }));
    props.onAddContext?.(activeClient.id, trimmed, ui.attachedFiles);
    ui.setDraft("");
    ui.setAttachedFiles([]);
  },
  handleRemoveEntry: (entryId: string) => {
    if (!activeClient) return;
    mut.setRemovedIds((prev) => ({ ...prev, [entryId]: true }));
    props.onRemoveContext?.(activeClient.id, entryId);
  },
  handleToggleSetting: (key: ClientContextSettingKey, value: boolean) => {
    if (!activeClient) return;
    mut.setSettingsByClient((prev) => ({
      ...prev,
      [activeClient.id]: { ...prev[activeClient.id], [key]: value },
    }));
    props.onToggleSetting?.(activeClient.id, key, value);
  },
});

const buildNavigationActions = <TSource,>(
  props: ClientContextProps<TSource>,
  activeClient: ClientContextClient | undefined,
  ui: ReturnType<typeof useUiPanelState>,
  sync: ReturnType<typeof useSyncStatus>,
  mut: ReturnType<typeof useClientMutations>,
) => {
  const handleSelectClient = (nextId: string) => {
    mut.setInnerClientId(nextId);
    ui.setFocusedKpiId(null);
    ui.setExpandedReportId(null);
    ui.setQuery("");
    ui.setFilter("all");
    sync.setSyncState("idle");
    props.onClientChange?.(nextId);
  };
  return {
    handleSelectClient,
    handleCreateClient: (name: string) => {
      const created = createBlankClient(name, mut.nextSeq());
      mut.setCreatedClients((prev) => [...prev, created]);
      handleSelectClient(created.id);
      props.onCreateClient?.(created.name);
    },
    handleSync: () => activeClient && sync.triggerSync(() => props.onSync?.(activeClient.id)),
    handleToggleKpi: (kpiId: string) => {
      const next = ui.focusedKpiId === kpiId ? null : kpiId;
      ui.setFocusedKpiId(next);
      if (next) ui.setInnerTab("financials");
    },
    handleJumpToReport: (title: string) => {
      const match = activeClient?.reports.find((item) => item.title === title);
      ui.setInnerTab("reports");
      if (match) ui.setExpandedReportId(match.id);
    },
    handleMentionReport: (title: string) => {
      ui.setInnerTab("context");
      ui.setDraft((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}@${title} `);
    },
    handleRegenerateReport: (reportId: string) => {
      if (!activeClient) return;
      ui.setRegeneratedId(reportId);
      props.onRegenerateReport?.(activeClient.id, reportId);
    },
  };
};

const deriveActiveClientSlice = (
  clients: readonly ClientContextClient[],
  clientId: string,
  mut: ReturnType<typeof useClientMutations>,
) => {
  const activeClient = clients.find((item) => item.id === clientId) ?? clients[0];
  const localAdded = activeClient ? (mut.addedByClient[activeClient.id] ?? []) : [];
  const allEntries = [...localAdded, ...(activeClient?.context ?? [])].filter(
    (entry) => !mut.removedIds[entry.id],
  );
  const override = activeClient ? mut.settingsByClient[activeClient.id] : undefined;
  return {
    activeClient,
    allEntries,
    resolvedSettings: { ...DEFAULT_SETTINGS, ...activeClient?.settings, ...override },
  };
};

const useClientContextState = <TSource,>(props: ClientContextProps<TSource>) => {
  const adapted = useAdaptedData(props);
  const model = normalizeClientContextData(adapted);
  const labels = { ...DEFAULT_CLIENT_CONTEXT_LABELS, ...props.labels };
  const initialId = props.defaultClientId ?? model.activeClientId ?? model.clients[0]?.id ?? "";
  const mut = useClientMutations(initialId);
  const ui = useUiPanelState(props.defaultTab ?? "context");
  const sync = useSyncStatus();

  const clients = [...model.clients, ...mut.createdClients];
  const slice = deriveActiveClientSlice(clients, props.clientId ?? mut.innerClientId, mut);

  return {
    model,
    labels,
    clients,
    activeClient: slice.activeClient,
    activeTab: props.activeTab ?? ui.innerTab,
    syncState: sync.syncState,
    ...ui,
    allEntries: slice.allEntries,
    visibleEntries: filterContextEntries(slice.allEntries, ui.query, ui.filter),
    resolvedSettings: slice.resolvedSettings,
    resolvedStatus: resolveDataStatus(props.status, isClientContextEmpty(model)),
    setActiveTab: ui.setInnerTab,
    ...buildNavigationActions(props, slice.activeClient, ui, sync, mut),
    ...buildEntryActions(
      props,
      slice.activeClient,
      model.me ?? { name: "林澈", initials: "LC" },
      labels.justNowLabel,
      ui,
      mut,
    ),
  };
};
const stripClientContextProps = <TSource,>(props: ClientContextProps<TSource>) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onRetry: _onRetry,
    variant: _variant,
    clientId: _clientId,
    defaultClientId: _defaultClientId,
    activeTab: _activeTab,
    defaultTab: _defaultTab,
    labels: _labels,
    onClientChange: _onClientChange,
    onCreateClient: _onCreateClient,
    onSync: _onSync,
    onAddContext: _onAddContext,
    onRemoveContext: _onRemoveContext,
    onRegenerateReport: _onRegenerateReport,
    onToggleSetting: _onToggleSetting,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const ClientContextNotesTab = <TSource,>({
  state,
  client,
  variant,
}: {
  state: ReturnType<typeof useClientContextState<TSource>>;
  client: ClientContextClient;
  variant: ClientContextStyleVariant;
}) => (
  <>
    <ClientContextComposer
      me={state.model.me ?? { name: "林澈", initials: "LC" }}
      draft={state.draft}
      attachedFiles={state.attachedFiles}
      reports={client.reports}
      labels={state.labels}
      onDraftChange={state.setDraft}
      onAttachFiles={(files) => state.setAttachedFiles((prev) => [...prev, ...files])}
      onRemoveAttachedFile={(id) =>
        state.setAttachedFiles((prev) => prev.filter((item) => item.id !== id))
      }
      onSubmit={state.handleAddContext}
    />
    <ClientContextTimeline
      entries={state.visibleEntries}
      reportTitles={client.reports.map((item) => item.title)}
      variant={variant}
      query={state.query}
      hasFilter={Boolean(state.query.trim() || state.filter !== "all")}
      labels={state.labels}
      onSelectReport={state.handleJumpToReport}
      onRemoveEntry={state.handleRemoveEntry}
      onResetFilters={() => {
        state.setQuery("");
        state.setFilter("all");
      }}
    />
  </>
);

const ClientContextTabContent = <TSource,>({
  state,
  client,
  variant,
}: {
  state: ReturnType<typeof useClientContextState<TSource>>;
  client: ClientContextClient;
  variant: ClientContextStyleVariant;
}) => {
  if (state.activeTab === "reports") {
    return (
      <ClientContextReportsPanel
        reports={client.reports}
        expandedReportId={state.expandedReportId}
        regeneratedId={state.regeneratedId}
        labels={state.labels}
        onToggleReport={(id) => state.setExpandedReportId((prev) => (prev === id ? null : id))}
        onMentionReport={state.handleMentionReport}
        onRegenerateReport={state.handleRegenerateReport}
      />
    );
  }
  if (state.activeTab === "financials") {
    return (
      <ClientContextFinancialsPanel
        kpis={client.kpis}
        variant={variant}
        focusedKpiId={state.focusedKpiId}
        labels={state.labels}
        onToggleFocus={state.handleToggleKpi}
      />
    );
  }
  if (state.activeTab === "settings") {
    return (
      <ClientContextSettingsPanel
        settings={state.resolvedSettings}
        labels={state.labels}
        onToggle={state.handleToggleSetting}
      />
    );
  }
  return <ClientContextNotesTab state={state} client={client} variant={variant} />;
};

const ClientContextContent = <TSource,>({
  state,
  variant,
}: {
  state: ReturnType<typeof useClientContextState<TSource>>;
  variant: ClientContextStyleVariant;
}) => {
  const client = state.activeClient;
  if (!client) return null;
  return (
    <>
      <ClientContextHeader
        client={client}
        clients={state.clients}
        variant={variant}
        syncState={state.syncState}
        labels={state.labels}
        onSync={state.handleSync}
        onSelectClient={state.handleSelectClient}
        onCreateClient={state.handleCreateClient}
      />
      <ClientContextKpiGrid
        clientId={client.id}
        kpis={client.kpis}
        variant={variant}
        focusedKpiId={state.focusedKpiId}
        onToggleFocus={state.handleToggleKpi}
      />
      <div data-slot="client-context-workspace" className={clientContextPanelClass(variant)}>
        <ClientContextTabsBar
          activeTab={state.activeTab}
          query={state.query}
          filter={state.filter}
          entries={state.allEntries}
          labels={state.labels}
          onTabChange={state.setActiveTab}
          onQueryChange={state.setQuery}
          onFilterChange={state.setFilter}
        />
        <div role="tabpanel">
          <ClientContextTabContent state={state} client={client} variant={variant} />
        </div>
      </div>
    </>
  );
};

export const ClientContext = <TSource = ClientContextData,>(props: ClientContextProps<TSource>) => {
  const variant: ClientContextStyleVariant = props.variant ?? "clean";
  const state = useClientContextState(props);

  return (
    <section
      {...stripClientContextProps(props)}
      aria-label={props["aria-label"] ?? state.labels.regionLabel}
      data-slot="client-context"
      data-variant={variant}
      data-status={state.resolvedStatus}
      aria-busy={state.resolvedStatus === "loading" || undefined}
      className={cn(clientContextRootClass(variant), props.className)}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
      >
        <ClientContextContent state={state} variant={variant} />
      </DataState>
    </section>
  );
};
