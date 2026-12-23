// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentChatRailScreen：双侧边栏 AI 助手工作台（紧凑图标导轨 + 项目与会话栏 + 联网引用对话流 + 右侧检索发现面板）。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  MessageSquare,
  Mic,
  PanelLeft,
  PanelRight,
  Pin,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  SquarePen,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const agentChatRailRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 overflow-hidden bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[740px] min-h-[580px] rounded-xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-[580px]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentChatRailPaneVariants = cva(
  "box-border flex min-h-0 shrink-0 flex-col overflow-hidden",
  {
    variants: {
      pane: {
        rail: "w-[50px] bg-background py-3",
        sidebar: "hidden w-[228px] bg-background @[760px]:flex",
        findings:
          "hidden w-[340px] my-2 mr-2 rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)] @[1020px]:flex",
      },
    },
    defaultVariants: { pane: "sidebar" },
  },
);

export const agentChatRailBadgeVariants = cva(
  "box-border inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-foreground",
        primary: "bg-signal/10 text-signal",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const railInsetCenterCardClass =
  "my-2 mr-2 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]";

export const railHairlineCardClass =
  "rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)]";

export const railComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const railIconButtonClass =
  "box-border inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-all duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";

export const railCompactButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const railSessionRowClass =
  "box-border flex min-w-0 flex-1 cursor-pointer appearance-none flex-col gap-0.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-foreground/85 transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring aria-[current=page]:bg-secondary/90 aria-[current=page]:font-medium aria-[current=page]:text-foreground";

export const railCitationPillClass =
  "box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2 py-1 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const railScrollContainerClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const railSearchInputClass =
  "box-border h-8 w-full rounded-lg border-0 bg-card pr-2.5 pl-8 text-[12px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)]";

export const railComposerTextareaClass =
  "box-border max-h-28 min-h-[42px] w-full resize-none border-0 bg-transparent text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground";

export const railSendButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const railWebSearchToggleVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-signal/10 text-signal",
        false: "bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);
/** 最左侧图标导轨项 */
export interface AgentChatRailNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badgeCount?: number;
}

/** 次级侧边栏可切换项目 */
export interface AgentChatRailProject {
  id: string;
  name: string;
  monogram?: string;
  summary?: string;
  sessionCount?: number;
}

/** 会话列表条目 */
export interface AgentChatRailSession {
  id: string;
  projectId: string;
  title: string;
  preview?: string;
  updatedAt?: string;
  pinned?: boolean;
  citationCount?: number;
}

/** 对话消息关联的联网引用徽章 */
export interface AgentChatRailCitation {
  sourceId: string;
  index: number;
  label: string;
  domain?: string;
}

/** 中央对话流单条消息 */
export interface AgentChatRailMessage {
  id: string;
  sessionId?: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  citations?: readonly AgentChatRailCitation[];
}

/** 右侧检索发现摘要条目 */
export interface AgentChatRailFinding {
  id: string;
  title: string;
  summary: string;
  tag?: string;
  tone?: "neutral" | "primary" | "success" | "warning" | "destructive";
  sourceId?: string;
}

/** 右侧检索来源与摘录条目 */
export interface AgentChatRailSource {
  id: string;
  index: number;
  title: string;
  domain: string;
  excerpt: string;
  publishedAt?: string;
  relevanceScore?: number;
  href?: string;
  highlights?: readonly string[];
}

/** AgentChatRailScreen 完整数据模型 */
export interface AgentChatRailData {
  workspaceName?: string;
  railItems?: readonly AgentChatRailNavItem[];
  projects?: readonly AgentChatRailProject[];
  sessions?: readonly AgentChatRailSession[];
  messages?: readonly AgentChatRailMessage[];
  findings?: readonly AgentChatRailFinding[];
  sources?: readonly AgentChatRailSource[];
  suggestedPrompts?: readonly string[];
}

/** 发送消息时的上下文负载 */
export interface AgentChatRailSendPayload {
  content: string;
  sessionId: string;
  projectId: string;
  webSearch: boolean;
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentChatRailLabels extends DataStateLabels {
  railNavLabel: string;
  sessionsNavLabel: string;
  findingsPanelLabel: string;
  projectSwitcherLabel: string;
  searchSessionsPlaceholder: string;
  newSessionAction: string;
  pinnedHeading: string;
  recentHeading: string;
  emptySessions: string;
  pinSession: string;
  unpinSession: string;
  toggleSidebarLabel: string;
  openFindingsLabel: string;
  closeFindingsLabel: string;
  findingsHeading: string;
  sourcesHeading: string;
  excerptHeading: string;
  openExternalSource: string;
  blockedLinkNotice: string;
  webSearchToggle: string;
  composerPlaceholder: string;
  composerAriaLabel: string;
  sendAction: string;
  userRoleLabel: string;
  assistantRoleLabel: string;
  citationsCountLabel: (count: string) => string;
  relevanceLabel: (score: string) => string;
  allProjectsFallback: string;
}

export interface AgentChatRailBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时传递给 AppShell 的外壳数据 */
  shellData?: AppShellData;
  /** 受控最左侧图标导轨激活 ID */
  activeRailId?: string;
  /** 非受控初始导轨激活 ID */
  defaultActiveRailId?: string;
  /** 切换导轨项回调 */
  onRailChange?: (railId: string) => void;
  /** 受控当前项目 ID */
  activeProjectId?: string;
  /** 非受控初始项目 ID */
  defaultActiveProjectId?: string;
  /** 切换项目回调 */
  onProjectChange?: (projectId: string) => void;
  /** 受控当前会话 ID */
  activeSessionId?: string;
  /** 非受控初始会话 ID */
  defaultActiveSessionId?: string;
  /** 选择会话回调 */
  onSelectSession?: (sessionId: string) => void;
  /** 新建会话回调 */
  onNewSession?: (projectId: string) => void;
  /** 置顶或取消置顶会话回调 */
  onTogglePinSession?: (sessionId: string, pinned: boolean) => void;
  /** 受控当前选中的来源 ID */
  selectedSourceId?: string;
  /** 非受控初始选中来源 ID */
  defaultSelectedSourceId?: string;
  /** 选择来源或点击消息内引用徽章回调 */
  onSelectSource?: (sourceId: string) => void;
  /** 点击通过白名单校验的外链回调 */
  onOpenSourceLink?: (sourceId: string, href: string) => void;
  /** 受控右侧检索发现面板开关 */
  findingsOpen?: boolean;
  /** 非受控右侧检索发现面板初始状态 */
  defaultFindingsOpen?: boolean;
  /** 开关右侧检索发现面板回调 */
  onFindingsOpenChange?: (open: boolean) => void;
  /** 提交对话输入回调 */
  onSendMessage?: (payload: AgentChatRailSendPayload) => void;
  /** 切换联网检索模式回调 */
  onToggleWebSearch?: (enabled: boolean) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentChatRailLabels>;
}

export type AgentChatRailScreenProps<TSource = AgentChatRailData> = AgentChatRailBaseProps &
  DataSourceProps<AgentChatRailData, TSource>;
export const DEFAULT_AGENT_CHAT_RAIL_LABELS: AgentChatRailLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  railNavLabel: "功能导轨",
  sessionsNavLabel: "项目与会话列表",
  findingsPanelLabel: "检索发现与来源摘录",
  projectSwitcherLabel: "切换当前项目",
  searchSessionsPlaceholder: "检索会话标题或摘要…",
  newSessionAction: "新建会话",
  pinnedHeading: "已置顶",
  recentHeading: "近期会话",
  emptySessions: "未找到匹配的会话记录",
  pinSession: "置顶会话",
  unpinSession: "取消置顶",
  toggleSidebarLabel: "切换会话侧栏",
  openFindingsLabel: "打开检索发现面板",
  closeFindingsLabel: "收起检索发现面板",
  findingsHeading: "关键发现",
  sourcesHeading: "联网来源",
  excerptHeading: "来源摘录",
  openExternalSource: "访问原始来源",
  blockedLinkNotice: "链接协议受限，已阻止跳转",
  webSearchToggle: "联网检索",
  composerPlaceholder: "输入研究问题或代码分析指令，Enter 发送…",
  composerAriaLabel: "对话输入框",
  sendAction: "发送",
  userRoleLabel: "我",
  assistantRoleLabel: "研究助手",
  citationsCountLabel: (count) => `${count} 条引用`,
  relevanceLabel: (score) => `相关度 ${score}%`,
  allProjectsFallback: "默认项目",
};

const isSafeRailHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const railListLen = (items?: readonly unknown[]): number => items?.length ?? 0;

const firstRailItemId = <T extends { id: string }>(items?: readonly T[]): string =>
  items?.[0]?.id ?? "";

const isAgentChatRailDataEmpty = (data?: AgentChatRailData): boolean => {
  if (!data) return true;
  const total =
    railListLen(data.projects) +
    railListLen(data.sessions) +
    railListLen(data.messages) +
    railListLen(data.sources);
  return total === 0;
};

const formatRailNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const getRailMonogram = (text: string): string => {
  const cleaned = text.trim();
  return cleaned ? cleaned.slice(0, 2).toUpperCase() : "PR";
};

const filterRailSessions = (
  sessions: readonly AgentChatRailSession[],
  projectId: string,
  query: string,
): readonly AgentChatRailSession[] => {
  const normalized = query.trim().toLowerCase();
  return sessions.filter((session) => {
    if (projectId && session.projectId !== projectId) return false;
    if (!normalized) return true;
    const inTitle = session.title.toLowerCase().includes(normalized);
    const inPreview = session.preview?.toLowerCase().includes(normalized) ?? false;
    return inTitle || inPreview;
  });
};

const partitionRailSessions = (
  sessions: readonly AgentChatRailSession[],
  pinnedOverrides: Readonly<Record<string, boolean>>,
): {
  pinned: readonly AgentChatRailSession[];
  recent: readonly AgentChatRailSession[];
} => {
  const pinned: AgentChatRailSession[] = [];
  const recent: AgentChatRailSession[] = [];
  for (const item of sessions) {
    const isPinned = Object.hasOwn(pinnedOverrides, item.id)
      ? Boolean(pinnedOverrides[item.id])
      : Boolean(item.pinned);
    if (isPinned) pinned.push({ ...item, pinned: true });
    else recent.push({ ...item, pinned: false });
  }
  return { pinned, recent };
};

const filterRailSessionMessages = (
  messages: readonly AgentChatRailMessage[],
  localMessages: readonly AgentChatRailMessage[],
  activeSessionId: string,
): readonly AgentChatRailMessage[] => {
  const combined = [...messages, ...localMessages];
  if (!activeSessionId) return combined;
  const matched = combined.filter((msg) => !msg.sessionId || msg.sessionId === activeSessionId);
  return matched.length > 0 ? matched : combined;
};

const useRailControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripRailScreenProps = (
  props: AgentChatRailBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    activeRailId: _ari,
    defaultActiveRailId: _dari,
    onRailChange: _orc,
    activeProjectId: _api,
    defaultActiveProjectId: _dapi,
    onProjectChange: _opc,
    activeSessionId: _asi,
    defaultActiveSessionId: _dasi,
    onSelectSession: _oss,
    onNewSession: _ons,
    onTogglePinSession: _otps,
    selectedSourceId: _ssi,
    defaultSelectedSourceId: _dssi,
    onSelectSource: _osrc,
    onOpenSourceLink: _oosl,
    findingsOpen: _fo,
    defaultFindingsOpen: _dfo,
    onFindingsOpenChange: _ofoc,
    onSendMessage: _osm,
    onToggleWebSearch: _otws,
    ...domProps
  } = props;
  return domProps;
};
interface RailIconStripProps {
  workspaceName?: string;
  items: readonly AgentChatRailNavItem[];
  activeRailId: string;
  sidebarOpen: boolean;
  navAriaLabel: string;
  labels: AgentChatRailLabels;
  onSelectRail: (id: string) => void;
  onToggleSidebar: () => void;
}

const RailNavButton = ({
  item,
  active,
  onSelect,
}: {
  item: AgentChatRailNavItem;
  active: boolean;
  onSelect: (id: string) => void;
}) => (
  <button
    type="button"
    aria-label={item.label}
    title={item.label}
    aria-current={active ? "page" : undefined}
    onClick={() => onSelect(item.id)}
    className={cn(railIconButtonClass, "relative")}
  >
    {item.icon ?? <Compass className="size-4" aria-hidden="true" />}
    {Boolean(item.badgeCount) && (
      <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-signal" />
    )}
  </button>
);

const RailIconStrip = (p: RailIconStripProps) => {
  const monogram = getRailMonogram(p.workspaceName ?? "N").slice(0, 1);
  return (
    <nav
      aria-label={p.navAriaLabel}
      data-slot="agent-chat-rail-strip"
      className={cn(agentChatRailPaneVariants({ pane: "rail" }), "items-center justify-between")}
    >
      <div className="flex flex-col items-center gap-2">
        <span
          aria-hidden="true"
          className="mb-1 inline-flex size-7 items-center justify-center rounded-[8px] bg-primary text-[11px] font-semibold text-primary-foreground"
        >
          {monogram}
        </span>
        {p.items.map((item) => (
          <RailNavButton
            key={item.id}
            item={item}
            active={p.activeRailId === item.id}
            onSelect={p.onSelectRail}
          />
        ))}
      </div>
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          aria-label={p.labels.toggleSidebarLabel}
          aria-pressed={p.sidebarOpen}
          title={p.labels.toggleSidebarLabel}
          onClick={p.onToggleSidebar}
          className={railIconButtonClass}
        >
          <PanelLeft className="size-4" aria-hidden="true" />
        </button>
        <span
          aria-hidden="true"
          className="inline-flex size-7 items-center justify-center rounded-full bg-signal/12 text-[10.5px] font-semibold text-signal"
        >
          LC
        </span>
      </div>
    </nav>
  );
};

const RailProjectDropdown = ({
  projects,
  activeProjectId,
  formatValue,
  onPick,
}: {
  projects: readonly AgentChatRailProject[];
  activeProjectId: string;
  formatValue?: (value: number) => string;
  onPick: (projectId: string) => void;
}) => (
  <div
    data-slot="agent-chat-rail-project-menu"
    className="absolute inset-x-2 top-full z-(--ui-z-dropdown) mt-1 box-border overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_rgba(0,0,0,0.08)]"
  >
    {projects.map((project) => (
      <button
        key={project.id}
        type="button"
        onClick={() => onPick(project.id)}
        className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <span className="flex min-w-0 items-center gap-2">
          <FolderKanban className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate font-medium">{project.name}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {project.sessionCount !== undefined && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatRailNumber(project.sessionCount, formatValue)}
            </span>
          )}
          {project.id === activeProjectId && (
            <Check className="size-3.5 text-signal" aria-hidden="true" />
          )}
        </span>
      </button>
    ))}
  </div>
);

interface RailProjectSwitcherProps {
  projects: readonly AgentChatRailProject[];
  activeProjectId: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelectProject: (projectId: string) => void;
  onNewSession: () => void;
}

const RailProjectSwitcher = (p: RailProjectSwitcherProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const current = p.projects.find((item) => item.id === p.activeProjectId) ?? p.projects[0];
  const displayName = current?.name ?? p.labels.allProjectsFallback;

  return (
    <div className="relative flex h-12 shrink-0 items-center justify-between gap-1 px-2.5">
      <button
        type="button"
        aria-label={p.labels.projectSwitcherLabel}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
        className="box-border flex min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <span className="truncate text-[13px] font-semibold text-foreground">{displayName}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={p.labels.newSessionAction}
        title={p.labels.newSessionAction}
        onClick={p.onNewSession}
        className={railCompactButtonClass}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
      {menuOpen && p.projects.length > 0 && (
        <RailProjectDropdown
          projects={p.projects}
          activeProjectId={p.activeProjectId}
          formatValue={p.formatValue}
          onPick={(id) => {
            p.onSelectProject(id);
            setMenuOpen(false);
          }}
        />
      )}
    </div>
  );
};
interface RailSessionRowProps {
  session: AgentChatRailSession;
  active: boolean;
  labels: AgentChatRailLabels;
  onSelect: (id: string) => void;
  onTogglePin: (id: string, nextPinned: boolean) => void;
}

const RailSessionRow = (p: RailSessionRowProps) => (
  <li className="group flex items-center gap-0.5">
    <button
      type="button"
      aria-current={p.active ? "page" : undefined}
      onClick={() => p.onSelect(p.session.id)}
      className={railSessionRowClass}
    >
      <span className="truncate text-[12.5px] leading-snug">{p.session.title}</span>
    </button>
    <button
      type="button"
      aria-label={p.session.pinned ? p.labels.unpinSession : p.labels.pinSession}
      aria-pressed={Boolean(p.session.pinned)}
      onClick={() => p.onTogglePin(p.session.id, !p.session.pinned)}
      className={cn(
        railCompactButtonClass,
        p.session.pinned
          ? "text-signal opacity-90"
          : "opacity-0 group-hover:opacity-70 hover:opacity-100 focus-visible:opacity-100",
      )}
    >
      <Pin className="size-3" aria-hidden="true" />
    </button>
  </li>
);

interface RailSessionGroupProps {
  heading: string;
  sessions: readonly AgentChatRailSession[];
  activeSessionId: string;
  labels: AgentChatRailLabels;
  onSelect: (id: string) => void;
  onTogglePin: (id: string, nextPinned: boolean) => void;
}

const RailSessionGroup = (p: RailSessionGroupProps) => {
  if (p.sessions.length === 0) return null;
  return (
    <div className="space-y-1">
      <p className="m-0 px-2.5 text-[11px] font-medium text-muted-foreground">{p.heading}</p>
      <ul className="m-0 list-none space-y-0.5 p-0">
        {p.sessions.map((session) => (
          <RailSessionRow
            key={session.id}
            session={session}
            active={session.id === p.activeSessionId}
            labels={p.labels}
            onSelect={p.onSelect}
            onTogglePin={p.onTogglePin}
          />
        ))}
      </ul>
    </div>
  );
};

const RailSessionSearchToolbar = ({
  query,
  labels,
  onSearchChange,
  onNewSession,
}: {
  query: string;
  labels: AgentChatRailLabels;
  onSearchChange: (value: string) => void;
  onNewSession: () => void;
}) => (
  <div className="space-y-2 px-2.5 pb-2">
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchSessionsPlaceholder}
        aria-label={labels.searchSessionsPlaceholder}
        className={railSearchInputClass}
      />
    </div>
    <button
      type="button"
      onClick={onNewSession}
      className="box-border flex h-8 w-full cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-2 text-left text-[12.5px] font-medium text-foreground/85 transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <SquarePen className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span>{labels.newSessionAction}</span>
    </button>
  </div>
);

interface RailSessionSidebarProps {
  projects: readonly AgentChatRailProject[];
  sessions: readonly AgentChatRailSession[];
  activeProjectId: string;
  activeSessionId: string;
  pinnedOverrides: Readonly<Record<string, boolean>>;
  searchQuery: string;
  navAriaLabel: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (value: string) => void;
  onSelectProject: (projectId: string) => void;
  onSelectSession: (sessionId: string) => void;
  onNewSession: () => void;
  onTogglePinSession: (sessionId: string, nextPinned: boolean) => void;
}

const RailSessionGroupsBody = (p: {
  pinned: readonly AgentChatRailSession[];
  recent: readonly AgentChatRailSession[];
  activeSessionId: string;
  labels: AgentChatRailLabels;
  onSelectSession: (sessionId: string) => void;
  onTogglePinSession: (sessionId: string, nextPinned: boolean) => void;
}) => {
  if (p.pinned.length === 0 && p.recent.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-1.5 py-10 text-center">
        <MessageSquare className="size-4 text-muted-foreground" aria-hidden="true" />
        <p className="m-0 text-xs text-muted-foreground">{p.labels.emptySessions}</p>
      </div>
    );
  }
  return (
    <>
      <RailSessionGroup
        heading={p.labels.pinnedHeading}
        sessions={p.pinned}
        activeSessionId={p.activeSessionId}
        labels={p.labels}
        onSelect={p.onSelectSession}
        onTogglePin={p.onTogglePinSession}
      />
      <RailSessionGroup
        heading={p.labels.recentHeading}
        sessions={p.recent}
        activeSessionId={p.activeSessionId}
        labels={p.labels}
        onSelect={p.onSelectSession}
        onTogglePin={p.onTogglePinSession}
      />
    </>
  );
};

const RailSessionSidebar = (p: RailSessionSidebarProps) => {
  const { pinned, recent } = partitionRailSessions(p.sessions, p.pinnedOverrides);

  return (
    <aside
      aria-label={p.navAriaLabel}
      data-slot="agent-chat-rail-sidebar"
      className={agentChatRailPaneVariants({ pane: "sidebar" })}
    >
      <RailProjectSwitcher
        projects={p.projects}
        activeProjectId={p.activeProjectId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectProject={p.onSelectProject}
        onNewSession={p.onNewSession}
      />
      <RailSessionSearchToolbar
        query={p.searchQuery}
        labels={p.labels}
        onSearchChange={p.onSearchChange}
        onNewSession={p.onNewSession}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(railScrollContainerClass, "space-y-4 px-2 pb-3")}
      >
        <RailSessionGroupsBody
          pinned={pinned}
          recent={recent}
          activeSessionId={p.activeSessionId}
          labels={p.labels}
          onSelectSession={p.onSelectSession}
          onTogglePinSession={p.onTogglePinSession}
        />
      </div>
    </aside>
  );
};
interface RailChatHeaderProps {
  title: string;
  projectName?: string;
  sourceCount: number;
  findingsOpen: boolean;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onToggleFindings: () => void;
}

const RailChatHeader = ({
  title,
  projectName,
  sourceCount,
  findingsOpen,
  labels,
  formatValue,
  onToggleFindings,
}: RailChatHeaderProps) => (
  <header
    data-slot="agent-chat-rail-header"
    className="flex h-11 shrink-0 items-center justify-between gap-2 px-4"
  >
    <div className="flex min-w-0 items-center gap-1.5 text-[12.5px]">
      {projectName && <span className="shrink-0 text-muted-foreground">{projectName}</span>}
      {projectName && (
        <span className="shrink-0 text-muted-foreground/60" aria-hidden="true">
          /
        </span>
      )}
      <h2 className="m-0 truncate text-[13px] font-medium text-foreground">{title}</h2>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      {sourceCount > 0 && (
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {labels.citationsCountLabel(formatRailNumber(sourceCount, formatValue))}
        </span>
      )}
      <button
        type="button"
        aria-label={findingsOpen ? labels.closeFindingsLabel : labels.openFindingsLabel}
        aria-pressed={findingsOpen}
        onClick={onToggleFindings}
        className={railCompactButtonClass}
      >
        <PanelRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  </header>
);

const RailCitationBar = ({
  citations,
  selectedSourceId,
  onSelectSource,
}: {
  citations: readonly AgentChatRailCitation[];
  selectedSourceId: string;
  onSelectSource: (sourceId: string) => void;
}) => (
  <div className="mt-2.5 flex flex-wrap gap-1.5">
    {citations.map((citation) => {
      const selected = citation.sourceId === selectedSourceId;
      return (
        <button
          key={`${citation.sourceId}-${citation.index}`}
          type="button"
          aria-pressed={selected}
          onClick={() => onSelectSource(citation.sourceId)}
          className={cn(
            railCitationPillClass,
            selected && "bg-signal/10 text-signal shadow-[0_0_0_0.5px_var(--ui-signal)]",
          )}
        >
          <FileText className="size-3 shrink-0 text-signal" aria-hidden="true" />
          <span className="font-mono text-[10px]">[{citation.index}]</span>
          <span className="max-w-44 truncate">{citation.label}</span>
        </button>
      );
    })}
  </div>
);

const RailMessageItem = ({
  message,
  selectedSourceId,
  labels,
  onSelectSource,
}: {
  message: AgentChatRailMessage;
  selectedSourceId: string;
  labels: AgentChatRailLabels;
  onSelectSource: (sourceId: string) => void;
}) => {
  if (message.role === "user") {
    return (
      <article data-role="user" className="flex flex-col items-end">
        <div className="box-border max-w-[78%] rounded-2xl bg-secondary px-3.5 py-2 text-[13px] leading-relaxed text-foreground">
          <p className="m-0 whitespace-pre-line">{message.content}</p>
        </div>
      </article>
    );
  }
  const hasCitations = Boolean(message.citations && message.citations.length > 0);
  return (
    <article data-role="assistant" className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
        <Sparkles className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="font-medium text-foreground">{labels.assistantRoleLabel}</span>
        {message.timestamp && <span className="text-[11px] tabular-nums">{message.timestamp}</span>}
      </div>
      {hasCitations && (
        <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
          <span>已完成联网检索 · 引用 {message.citations?.length ?? 0} 份来源</span>
        </div>
      )}
      <div className="w-full text-[13px] leading-[1.65] text-foreground">
        <p className="m-0 whitespace-pre-line">{message.content}</p>
        {hasCitations && message.citations && (
          <RailCitationBar
            citations={message.citations}
            selectedSourceId={selectedSourceId}
            onSelectSource={onSelectSource}
          />
        )}
      </div>
    </article>
  );
};

interface RailMessageListProps {
  messages: readonly AgentChatRailMessage[];
  selectedSourceId: string;
  suggestedPrompts: readonly string[];
  labels: AgentChatRailLabels;
  onSelectSource: (sourceId: string) => void;
  onPickPrompt: (prompt: string) => void;
}

const RailMessageList = ({
  messages,
  selectedSourceId,
  suggestedPrompts,
  labels,
  onSelectSource,
  onPickPrompt,
}: RailMessageListProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    data-slot="agent-chat-rail-messages"
    className={cn(railScrollContainerClass, "px-6 py-3")}
  >
    <div className="mx-auto flex max-w-[580px] flex-col gap-5">
      {messages.map((message) => (
        <RailMessageItem
          key={message.id}
          message={message}
          selectedSourceId={selectedSourceId}
          labels={labels}
          onSelectSource={onSelectSource}
        />
      ))}
      {suggestedPrompts.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onPickPrompt(prompt)}
              className="box-border cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-left text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}
    </div>
  </div>
);

interface RailComposerProps {
  value: string;
  webSearch: boolean;
  labels: AgentChatRailLabels;
  onChange: (value: string) => void;
  onToggleWebSearch: () => void;
  onSubmit: () => void;
}

interface RailComposerFooterProps {
  webSearch: boolean;
  canSubmit: boolean;
  labels: AgentChatRailLabels;
  onToggleWebSearch: () => void;
}

const RailComposerFooter = (p: RailComposerFooterProps) => (
  <div className="mt-2 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Plus className="size-3.5" />
      </span>
      <button
        type="button"
        aria-pressed={p.webSearch}
        onClick={p.onToggleWebSearch}
        className={railWebSearchToggleVariants({ active: p.webSearch })}
      >
        <Globe className="size-3.5" aria-hidden="true" />
        <span>{p.labels.webSearchToggle}</span>
      </button>
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Mic className="size-3.5" />
      </span>
      <button
        type="submit"
        disabled={!p.canSubmit}
        aria-label={p.labels.sendAction}
        className={railSendButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const RailComposer = (p: RailComposerProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      p.onSubmit();
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        p.onSubmit();
      }}
      data-slot="agent-chat-rail-composer"
      className="shrink-0 bg-card px-6 pt-1 pb-4"
    >
      <div className={cn("mx-auto max-w-[580px]", railComposerCardClass)}>
        <textarea
          rows={2}
          value={p.value}
          onChange={(event) => p.onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={p.labels.composerPlaceholder}
          aria-label={p.labels.composerAriaLabel}
          className={railComposerTextareaClass}
        />
        <RailComposerFooter
          webSearch={p.webSearch}
          canSubmit={p.value.trim().length > 0}
          labels={p.labels}
          onToggleWebSearch={p.onToggleWebSearch}
        />
      </div>
    </form>
  );
};
const RailSourceLink = ({
  source,
  labels,
  onOpenLink,
}: {
  source: AgentChatRailSource;
  labels: AgentChatRailLabels;
  onOpenLink?: (sourceId: string, href: string) => void;
}) => {
  if (!source.href) return null;
  if (isSafeRailHref(source.href)) {
    const safeHref = source.href;
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onOpenLink?.(source.id, safeHref)}
        className="inline-flex items-center gap-1 text-[11.5px] font-medium text-signal underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{labels.openExternalSource}</span>
        <ExternalLink className="size-3" aria-hidden="true" />
      </a>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-warning">
      <ShieldAlert className="size-3" aria-hidden="true" />
      <span>{labels.blockedLinkNotice}</span>
    </span>
  );
};

const RailSourceDetailCard = (p: {
  source: AgentChatRailSource;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onOpenLink?: (sourceId: string, href: string) => void;
}) => (
  <section
    data-slot="agent-chat-rail-excerpt"
    className="space-y-2 rounded-xl bg-secondary/40 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] font-medium text-muted-foreground">
        {p.labels.excerptHeading}
      </span>
      {p.source.relevanceScore !== undefined && (
        <span className={agentChatRailBadgeVariants({ tone: "success" })}>
          {p.labels.relevanceLabel(formatRailNumber(p.source.relevanceScore, p.formatValue))}
        </span>
      )}
    </div>
    <p className="m-0 text-[12px] font-medium text-foreground">
      [{p.source.index}] {p.source.title}
    </p>
    <blockquote className="m-0 border-l-2 border-signal pl-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
      {p.source.excerpt}
    </blockquote>
    {p.source.highlights && p.source.highlights.length > 0 && (
      <div className="flex flex-wrap gap-1">
        {p.source.highlights.map((tag) => (
          <span key={tag} className={agentChatRailBadgeVariants({ tone: "neutral" })}>
            {tag}
          </span>
        ))}
      </div>
    )}
    <RailSourceLink source={p.source} labels={p.labels} onOpenLink={p.onOpenLink} />
  </section>
);

const RailFindingCard = ({
  finding,
  onSelectSource,
}: {
  finding: AgentChatRailFinding;
  onSelectSource: (sourceId: string) => void;
}) => {
  const inner = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-foreground">{finding.title}</span>
        {finding.tag && (
          <span className={agentChatRailBadgeVariants({ tone: finding.tone ?? "neutral" })}>
            {finding.tag}
          </span>
        )}
      </div>
      <p className="m-0 mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
        {finding.summary}
      </p>
    </>
  );

  if (finding.sourceId) {
    const linkedId = finding.sourceId;
    return (
      <button
        type="button"
        onClick={() => onSelectSource(linkedId)}
        className={cn(
          railHairlineCardClass,
          "box-border block w-full cursor-pointer appearance-none border-0 p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        )}
      >
        {inner}
      </button>
    );
  }
  return <div className={cn(railHairlineCardClass, "p-2.5")}>{inner}</div>;
};

const RailSourceButton = ({
  source,
  selected,
  onSelect,
}: {
  source: AgentChatRailSource;
  selected: boolean;
  onSelect: (sourceId: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={() => onSelect(source.id)}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none flex-col gap-1 rounded-xl border-0 p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      selected
        ? "bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-signal)]"
        : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/40",
    )}
  >
    <span className="flex w-full items-center justify-between gap-2">
      <span className="truncate text-[12px] font-medium text-foreground">
        <span className="mr-1 font-mono text-[11px] text-signal">[{source.index}]</span>
        {source.title}
      </span>
    </span>
    <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <Globe className="size-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{source.domain}</span>
      {source.publishedAt && (
        <span className="ml-auto shrink-0 font-mono text-[10.5px]">{source.publishedAt}</span>
      )}
    </span>
  </button>
);

const RailFindingsHeader = ({
  labels,
  sourceCount,
  onClose,
}: {
  labels: AgentChatRailLabels;
  sourceCount: number;
  onClose: () => void;
}) => (
  <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-background/60 px-2.5">
    <div className="flex min-w-0 items-center gap-1">
      <span className="inline-flex h-7 items-center gap-1.5 rounded-lg bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]">
        <FileText className="size-3 text-signal" aria-hidden="true" />
        <span className="truncate">{labels.findingsHeading}</span>
      </span>
      <span className="inline-flex h-7 items-center px-2 text-[11.5px] text-muted-foreground">
        {labels.sourcesHeading} ({sourceCount})
      </span>
    </div>
    <button
      type="button"
      aria-label={labels.closeFindingsLabel}
      onClick={onClose}
      className={railCompactButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

interface RailFindingsPanelProps {
  findings: readonly AgentChatRailFinding[];
  sources: readonly AgentChatRailSource[];
  selectedSourceId: string;
  panelAriaLabel: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelectSource: (sourceId: string) => void;
  onOpenSourceLink?: (sourceId: string, href: string) => void;
  onClose: () => void;
}

const RailSourcesListSection = ({
  sources,
  activeSourceId,
  labels,
  formatValue,
  onSelectSource,
}: {
  sources: readonly AgentChatRailSource[];
  activeSourceId?: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelectSource: (sourceId: string) => void;
}) => {
  if (sources.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.sourcesHeading} ({formatRailNumber(sources.length, formatValue)})
      </p>
      <div className="space-y-1.5">
        {sources.map((source) => (
          <RailSourceButton
            key={source.id}
            source={source}
            selected={activeSourceId === source.id}
            onSelect={onSelectSource}
          />
        ))}
      </div>
    </div>
  );
};

const RailFindingsPanel = (p: RailFindingsPanelProps) => {
  const activeSource = p.sources.find((item) => item.id === p.selectedSourceId) ?? p.sources[0];

  return (
    <aside
      aria-label={p.panelAriaLabel}
      data-slot="agent-chat-rail-findings"
      className={agentChatRailPaneVariants({ pane: "findings" })}
    >
      <RailFindingsHeader labels={p.labels} sourceCount={p.sources.length} onClose={p.onClose} />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={cn(railScrollContainerClass, "space-y-3.5 bg-card p-3.5")}
      >
        {p.findings.length > 0 && (
          <div className="space-y-2">
            {p.findings.map((finding) => (
              <RailFindingCard
                key={finding.id}
                finding={finding}
                onSelectSource={p.onSelectSource}
              />
            ))}
          </div>
        )}
        <RailSourcesListSection
          sources={p.sources}
          activeSourceId={activeSource?.id}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectSource={p.onSelectSource}
        />
        {activeSource && (
          <RailSourceDetailCard
            source={activeSource}
            labels={p.labels}
            formatValue={p.formatValue}
            onOpenLink={p.onOpenSourceLink}
          />
        )}
      </div>
    </aside>
  );
};
const useRailNavState = <TSource,>(
  props: AgentChatRailScreenProps<TSource>,
  model: AgentChatRailData,
) => {
  const [activeRailId, setActiveRailId] = useRailControlledState(
    props.activeRailId,
    props.defaultActiveRailId ?? firstRailItemId(model.railItems),
    props.onRailChange,
  );
  const [activeProjectId, setActiveProjectId] = useRailControlledState(
    props.activeProjectId,
    props.defaultActiveProjectId ?? firstRailItemId(model.projects),
    props.onProjectChange,
  );
  const [activeSessionId, setActiveSessionId] = useRailControlledState(
    props.activeSessionId,
    props.defaultActiveSessionId ?? firstRailItemId(model.sessions),
    props.onSelectSession,
  );
  return {
    activeRailId,
    setActiveRailId,
    activeProjectId,
    setActiveProjectId,
    activeSessionId,
    setActiveSessionId,
  };
};

const useRailInspectorState = <TSource,>(
  props: AgentChatRailScreenProps<TSource>,
  model: AgentChatRailData,
) => {
  const [selectedSourceId, setSelectedSourceId] = useRailControlledState(
    props.selectedSourceId,
    props.defaultSelectedSourceId ?? firstRailItemId(model.sources),
    props.onSelectSource,
  );
  const [findingsOpen, setFindingsOpen] = useRailControlledState(
    props.findingsOpen,
    props.defaultFindingsOpen ?? true,
    props.onFindingsOpenChange,
  );
  return { selectedSourceId, setSelectedSourceId, findingsOpen, setFindingsOpen };
};

const useRailWorkspaceBindings = <TSource,>(props: AgentChatRailScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentChatRailData, TSource>(props);
  const model = useMemo<AgentChatRailData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CHAT_RAIL_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isAgentChatRailDataEmpty(adapted));
  const nav = useRailNavState(props, model);
  const inspector = useRailInspectorState(props, model);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [composerValue, setComposerValue] = useState("");
  const [webSearch, setWebSearch] = useState(true);
  const [pinnedOverrides, setPinnedOverrides] = useState<Record<string, boolean>>({});
  const [localMessages, setLocalMessages] = useState<AgentChatRailMessage[]>([]);
  const visibleSessions = useMemo(
    () => filterRailSessions(model.sessions ?? [], nav.activeProjectId, searchQuery),
    [model.sessions, nav.activeProjectId, searchQuery],
  );
  const visibleMessages = useMemo(
    () => filterRailSessionMessages(model.messages ?? [], localMessages, nav.activeSessionId),
    [model.messages, localMessages, nav.activeSessionId],
  );
  return {
    model,
    labels,
    resolvedStatus,
    ...nav,
    ...inspector,
    sidebarOpen,
    setSidebarOpen,
    searchQuery,
    setSearchQuery,
    composerValue,
    setComposerValue,
    webSearch,
    setWebSearch,
    pinnedOverrides,
    setPinnedOverrides,
    setLocalMessages,
    visibleSessions,
    visibleMessages,
  };
};

type RailWorkspaceBindings = ReturnType<typeof useRailWorkspaceBindings>;

const useRailWorkspaceHandlers = <TSource,>(
  props: AgentChatRailScreenProps<TSource>,
  b: RailWorkspaceBindings,
) => {
  const selectProject = (projectId: string) => {
    b.setActiveProjectId(projectId);
    const first = b.model.sessions?.find((item) => item.projectId === projectId);
    if (first) b.setActiveSessionId(first.id);
  };
  const selectSource = (sourceId: string) => {
    b.setSelectedSourceId(sourceId);
    b.setFindingsOpen(true);
  };
  const togglePin = (sessionId: string, nextPinned: boolean) => {
    b.setPinnedOverrides((prev) => ({ ...prev, [sessionId]: nextPinned }));
    props.onTogglePinSession?.(sessionId, nextPinned);
  };
  const submitMessage = () => {
    const trimmed = b.composerValue.trim();
    if (!trimmed) return;
    b.setLocalMessages((prev) => [
      ...prev,
      {
        id: `local-${prev.length + 1}`,
        sessionId: b.activeSessionId,
        role: "user",
        content: trimmed,
      },
    ]);
    props.onSendMessage?.({
      content: trimmed,
      sessionId: b.activeSessionId,
      projectId: b.activeProjectId,
      webSearch: b.webSearch,
    });
    b.setComposerValue("");
  };
  return { selectProject, selectSource, togglePin, submitMessage };
};
const resolveRailChatTitle = (b: RailWorkspaceBindings): string => {
  const activeSession = b.model.sessions?.find((item) => item.id === b.activeSessionId);
  return activeSession?.title ?? b.model.workspaceName ?? b.labels.assistantRoleLabel;
};

const RailCenterColumn = <TSource,>({
  props,
  b,
  onSelectSource,
  onSubmit,
}: {
  props: AgentChatRailScreenProps<TSource>;
  b: RailWorkspaceBindings;
  onSelectSource: (sourceId: string) => void;
  onSubmit: () => void;
}) => {
  const activeProject = b.model.projects?.find((item) => item.id === b.activeProjectId);
  return (
    <section className={railInsetCenterCardClass}>
      <RailChatHeader
        title={resolveRailChatTitle(b)}
        projectName={activeProject?.name}
        sourceCount={b.model.sources?.length ?? 0}
        findingsOpen={b.findingsOpen}
        labels={b.labels}
        formatValue={props.formatValue}
        onToggleFindings={() => b.setFindingsOpen(!b.findingsOpen)}
      />
      <RailMessageList
        messages={b.visibleMessages}
        selectedSourceId={b.selectedSourceId}
        suggestedPrompts={b.model.suggestedPrompts ?? []}
        labels={b.labels}
        onSelectSource={onSelectSource}
        onPickPrompt={b.setComposerValue}
      />
      <RailComposer
        value={b.composerValue}
        webSearch={b.webSearch}
        labels={b.labels}
        onChange={b.setComposerValue}
        onToggleWebSearch={() => {
          const next = !b.webSearch;
          b.setWebSearch(next);
          props.onToggleWebSearch?.(next);
        }}
        onSubmit={onSubmit}
      />
    </section>
  );
};

const RailLeftPanes = <TSource,>({
  props,
  b,
  uid,
  onSelectProject,
  onTogglePin,
}: {
  props: AgentChatRailScreenProps<TSource>;
  b: RailWorkspaceBindings;
  uid: string;
  onSelectProject: (projectId: string) => void;
  onTogglePin: (sessionId: string, pinned: boolean) => void;
}) => (
  <>
    <RailIconStrip
      workspaceName={b.model.workspaceName}
      items={b.model.railItems ?? []}
      activeRailId={b.activeRailId}
      sidebarOpen={b.sidebarOpen}
      navAriaLabel={`${b.labels.railNavLabel} (${uid})`}
      labels={b.labels}
      onSelectRail={b.setActiveRailId}
      onToggleSidebar={() => b.setSidebarOpen((prev) => !prev)}
    />
    {b.sidebarOpen && (
      <RailSessionSidebar
        projects={b.model.projects ?? []}
        sessions={b.visibleSessions}
        activeProjectId={b.activeProjectId}
        activeSessionId={b.activeSessionId}
        pinnedOverrides={b.pinnedOverrides}
        searchQuery={b.searchQuery}
        navAriaLabel={`${b.labels.sessionsNavLabel} (${uid})`}
        labels={b.labels}
        formatValue={props.formatValue}
        onSearchChange={b.setSearchQuery}
        onSelectProject={onSelectProject}
        onSelectSession={b.setActiveSessionId}
        onNewSession={() => props.onNewSession?.(b.activeProjectId)}
        onTogglePinSession={onTogglePin}
      />
    )}
  </>
);

const RailWorkspaceLayout = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentChatRailScreenProps<TSource>;
  b: RailWorkspaceBindings;
  uid: string;
}) => {
  const h = useRailWorkspaceHandlers(props, b);
  return (
    <>
      <RailLeftPanes
        props={props}
        b={b}
        uid={uid}
        onSelectProject={h.selectProject}
        onTogglePin={h.togglePin}
      />
      <RailCenterColumn
        props={props}
        b={b}
        onSelectSource={h.selectSource}
        onSubmit={h.submitMessage}
      />
      {b.findingsOpen && (
        <RailFindingsPanel
          findings={b.model.findings ?? []}
          sources={b.model.sources ?? []}
          selectedSourceId={b.selectedSourceId}
          panelAriaLabel={`${b.labels.findingsPanelLabel} (${uid})`}
          labels={b.labels}
          formatValue={props.formatValue}
          onSelectSource={h.selectSource}
          onOpenSourceLink={props.onOpenSourceLink}
          onClose={() => b.setFindingsOpen(false)}
        />
      )}
    </>
  );
};

export const AgentChatRailScreen = <TSource = AgentChatRailData,>(
  props: AgentChatRailScreenProps<TSource>,
) => {
  const uid = useId();
  const b = useRailWorkspaceBindings(props);
  const inShell = Boolean(props.shell);
  const domProps = stripRailScreenProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-chat-rail-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentChatRailRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={b.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={b.labels}
        className="flex h-full min-h-0 w-full min-w-0"
      >
        <RailWorkspaceLayout props={props} b={b} uid={uid} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
