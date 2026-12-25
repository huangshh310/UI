// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowLeftRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const ipRoot = [
  "group/ip @container/ip box-border grid w-full max-w-[660px] min-w-0 grid-cols-1 overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_rgba(0,0,0,0.07)]",
].join(" ");

export const ipSurfaceCard = [
  "grid min-w-0 grid-cols-1 bg-card",
  "group-data-[surface=classic]/ip:overflow-hidden group-data-[surface=classic]/ip:rounded-2xl group-data-[surface=classic]/ip:border group-data-[surface=classic]/ip:border-border/75 group-data-[surface=classic]/ip:shadow-2xs",
].join(" ");

export const ipSearchBar = [
  "flex h-12 min-w-0 items-center gap-2 border-b border-border/80 px-3",
].join(" ");

export const ipBackBtn = [
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors",
  "hover:bg-muted hover:text-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const ipContextPill = [
  "inline-flex shrink-0 items-center rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground/85",
].join(" ");

export const ipSearchInput = [
  "h-full min-w-0 flex-1 border-0 bg-transparent text-[13px] text-foreground outline-none",
  "placeholder:text-muted-foreground",
].join(" ");

export const ipKbd = [
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border border-border/85 bg-muted/50 px-1.5 font-mono text-[11px] leading-none text-muted-foreground",
].join(" ");

export const ipSplitBody = [
  "grid min-w-0 grid-cols-1 @min-[34rem]/ip:h-[356px] @min-[34rem]/ip:grid-cols-[0.85fr_1.15fr]",
].join(" ");

export const ipListPane = [
  "min-w-0 max-h-[220px] overflow-y-auto border-b border-border/75 p-2 @min-[34rem]/ip:h-full @min-[34rem]/ip:max-h-none @min-[34rem]/ip:border-r @min-[34rem]/ip:border-b-0",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const ipGroupTitle = [
  "m-0 px-2 pt-2 pb-1 text-[11px] font-medium tracking-[0.04em] text-muted-foreground first:pt-1",
].join(" ");

export const ipListRow = [
  "flex h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-2 text-left transition-colors",
  "hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring",
  "data-[selected=true]:bg-accent/80 data-[selected=true]:hover:bg-accent/80",
].join(" ");

export const ipDetailPane = [
  "flex min-w-0 flex-col overflow-y-auto p-3.5 @min-[34rem]/ip:h-full",
].join(" ");

export const ipBanner = [
  "relative grid h-[104px] w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-border/75 bg-muted/25",
].join(" ");

export const ipSwitchTrack = [
  "relative inline-flex h-[18px] w-8 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const ipExploreBtn = [
  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border/85 bg-card px-3 text-xs font-medium text-foreground transition-colors",
  "hover:bg-muted/65 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ip:rounded-full",
].join(" ");

export const ipConnectPrimaryBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity",
  "hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ip:rounded-full",
].join(" ");

export const ipFooter = [
  "flex h-10 min-w-0 items-center justify-between gap-2 border-t border-border/75 px-3.5 text-xs text-muted-foreground",
  "group-data-[surface=classic]/ip:border-t-0 group-data-[surface=classic]/ip:px-3",
].join(" ");
export type IntegrationTone = "brand" | "light" | "ink";

export type IntegrationActionMode = "explore" | "connect";

export type IntegrationPickerSurface = "clean" | "classic";

export interface IntegrationItem {
  id: string;
  name: string;
  domain: string;
  category: string;
  description: string;
  features: readonly string[];
  connected?: boolean;
  tone?: IntegrationTone;
  color?: string;
  icon?: ReactNode;
}

export interface IntegrationPickerData {
  integrations: readonly IntegrationItem[];
  appName?: string;
  appIcon?: ReactNode;
}

export interface IntegrationPickerLabels extends DataStateLabels {
  defaultTitle: string;
  contextPill: string;
  backAria: string;
  searchPlaceholder: string;
  searchAria: string;
  listAria: string;
  connectedGroup: string;
  availableGroup: string;
  connectedBadge: string;
  noMatches: (query: string) => string;
  emptySelection: string;
  exploreAction: string;
  connectAction: string;
  disconnectAction: string;
  toggleAria: (name: string) => string;
  connectedCount: (connected: number, total: number) => string;
  moveHint: string;
  switchHint: string;
}

export interface IntegrationPickerBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children" | "onToggle">, DataStatusProps {
  title?: ReactNode;
  selectedId?: string;
  defaultSelected?: string;
  onSelectChange?: (id: string) => void;
  onToggle?: (id: string, connected: boolean) => void;
  onExplore?: (id: string) => void;
  onBack?: () => void;
  onClose?: () => void;
  action?: IntegrationActionMode;
  surface?: IntegrationPickerSurface;
  labels?: Partial<IntegrationPickerLabels>;
}

export type IntegrationPickerProps<TSource = IntegrationPickerData> = IntegrationPickerBaseProps &
  DataSourceProps<IntegrationPickerData, TSource>;
export const DEFAULT_APP_NAME = "Nova Studio";

const svg = (children: ReactNode): ReactNode => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-full shrink-0">
    {children}
  </svg>
);

const strokeIcon = (d: string, width = 1.5) =>
  svg(
    <path
      d={d}
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />,
  );

export const DefaultAppIcon = () =>
  svg(
    <>
      <rect x="3" y="3" width="4.6" height="4.6" rx="1.1" fill="currentColor" />
      <rect x="8.4" y="8.4" width="4.6" height="4.6" rx="1.1" fill="currentColor" />
      <rect
        x="8.4"
        y="3"
        width="4.6"
        height="4.6"
        rx="1.1"
        fill="currentColor"
        fillOpacity="0.45"
      />
      <rect
        x="3"
        y="8.4"
        width="4.6"
        height="4.6"
        rx="1.1"
        fill="currentColor"
        fillOpacity="0.45"
      />
    </>,
  );

const ICONS = {
  tasks: svg(
    <>
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4.2 10.6 10.6 4.2M6.2 12.2 12.2 6.2" stroke="currentColor" strokeWidth="1.4" />
    </>,
  ),
  wiki: svg(
    <>
      <rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M5.5 10.5V5.5l5 5V5.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </>,
  ),
  pay: strokeIcon(
    "M11.2 4.6c-.8-.6-1.8-.9-3-.9-1.6 0-2.7.8-2.7 2 0 1.2 1 1.7 2.6 2 1.8.4 3 .9 3 2.4 0 1.4-1.2 2.3-3.1 2.3-1.3 0-2.4-.4-3.3-1",
    1.7,
  ),
  design: svg(
    <>
      <circle cx="6.2" cy="4.4" r="1.7" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="9.8" cy="4.4" r="1.7" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="6.2" cy="8" r="1.7" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="9.8" cy="8" r="1.7" fill="currentColor" />
      <circle cx="6.2" cy="11.6" r="1.7" stroke="currentColor" strokeWidth="1.4" />
    </>,
  ),
  crm: svg(
    <>
      <circle cx="8" cy="8" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="4.2" r="1.3" fill="currentColor" />
      <circle cx="4" cy="11.8" r="1.3" fill="currentColor" />
      <path d="M9.6 6.4 11 5M6.4 9.6 5 11" stroke="currentColor" strokeWidth="1.4" />
    </>,
  ),
  store: strokeIcon("M4.2 5.8h7.6l-.8 7H5l-.8-7ZM6 5.8V4.6a2 2 0 0 1 4 0v1.2", 1.4),
  sheets: svg(
    <>
      <rect x="2.5" y="3" width="11" height="10" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2.5 6.5h11M7 6.5V13" stroke="currentColor" strokeWidth="1.4" />
    </>,
  ),
  pages: strokeIcon("M2.6 5.2 4.8 11l2.4-5.2L9.4 11l4-5.8", 1.6),
  edge: svg(<path d="M8 3.2 13 12.2H3L8 3.2Z" fill="currentColor" />),
  sprint: strokeIcon("M4 9.8 8 12.4l4-2.6M5 6.8 8 4.4l3 2.4", 1.5),
} as const;

type Seed = [id: keyof typeof ICONS, meta: string, description: string, features: string];

const SEEDS: readonly Seed[] = [
  [
    "tasks",
    "任务看板|tasks.nova.example|项目管理|brand|1|#5E6AD2",
    "将协作对话一键转为可执行任务，并保持状态与优先级双向同步。",
    "从任意消息快速创建任务|状态与负责人双向实时同步|自动关联客户需求单号",
  ],
  [
    "wiki",
    "团队知识库|wiki.nova.example|文档与百科|light|1|",
    "在工作区内实时检索技术文档、产品规格与会议纪要，保持信息一致。",
    "全文索引空间文档与模板|讨论结论自动归档至百科页|引用变更即时推送提醒",
  ],
  [
    "pay",
    "账单结算网关|pay.nova.example|支付与订阅|brand|1|#4F46E5",
    "统一接入订阅周期、发票核销与异常扣款事件，实时掌握营收流水。",
    "订阅升级与续费自动入账|退款与争议事件即时通知|按客户维度汇总月度账单",
  ],
  [
    "design",
    "矢量设计工坊|design.nova.example|界面设计|light|0|",
    "同步组件规范与评审批注，让研发与设计始终围绕同一版本协作。",
    "内嵌实时画板与版本快照|设计批注自动转为评审待办|同步设计变量与切图资源",
  ],
  [
    "crm",
    "客户关系中心|crm.nova.example|客户管理|brand|0|#EA580C",
    "聚合客户档案、商机阶段与服务记录，缩短线索跟进与交付周期。",
    "联系人与企业档案双向更新|商机推进阶段自动触发提醒|工单记录同步至客户时间线",
  ],
  [
    "store",
    "电商订单中心|store.nova.example|商业零售|brand|0|#65A30D",
    "打通商品库存、履约物流与售后退换流程，集中处理多渠道订单。",
    "订单履约状态实时回写|低库存阈值自动触发补货单|售后工单关联原始订单明细",
  ],
  [
    "sheets",
    "多维数据表|sheets.nova.example|结构化数据|light|0|",
    "将审批记录、排期计划与资产台账映射为结构化视图，支持条件同步。",
    "自定义字段映射与增量写入|视图筛选结果触发自动化流|按周期导出对账汇总表",
  ],
  [
    "pages",
    "站点发布引擎|pages.nova.example|门户构建|brand|0|#0284C7",
    "联动内容模型与静态站点发布管道，审核通过后自动触发增量构建。",
    "内容发布即刻触发预览构建|多环境域名与回滚记录追踪|表单提交实时写入工作区",
  ],
  [
    "edge",
    "边缘部署平台|edge.nova.example|研发工具|ink|0|",
    "监控预览分支构建状态与边缘节点发布日志，第一时间定位回滚。",
    "每次提交生成独立预览链接|构建失败自动附带错误摘要|生产发布前执行健康检查",
  ],
  [
    "sprint",
    "敏捷冲刺协作|sprint.nova.example|项目管理|light|0|",
    "同步迭代燃尽进度、工作量估算与阻塞风险，保持交付节奏透明。",
    "迭代目标与里程碑进度聚合|跨团队依赖延期自动预警|周报摘要按冲刺周期生成",
  ],
];

export const DEFAULT_INTEGRATIONS: readonly IntegrationItem[] = SEEDS.map(
  ([id, meta, description, features]) => {
    const [name = "", domain = "", category = "", tone = "light", active = "0", color = ""] =
      meta.split("|");
    return {
      id,
      name,
      domain,
      category,
      description,
      features: features.split("|"),
      tone: tone as IntegrationTone,
      connected: active === "1",
      color: color || undefined,
      icon: ICONS[id],
    };
  },
);

export const DEFAULT_INTEGRATION_PICKER_DATA: IntegrationPickerData = {
  appName: DEFAULT_APP_NAME,
  integrations: DEFAULT_INTEGRATIONS,
};

export const DEFAULT_INTEGRATION_PICKER_LABELS: IntegrationPickerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "集成目录",
  contextPill: "集成目录",
  backAria: "返回上一级",
  searchPlaceholder: "搜索集成...",
  searchAria: "搜索集成服务",
  listAria: "集成服务列表",
  connectedGroup: "已连接",
  availableGroup: "可接入",
  connectedBadge: "已连接",
  noMatches: (query) => `未找到匹配“${query}”的集成`,
  emptySelection: "选择一项集成以查看连接能力",
  exploreAction: "查看集成详情",
  connectAction: "连接集成",
  disconnectAction: "断开连接",
  toggleAria: (name) => `切换 ${name} 连接状态`,
  connectedCount: (connected, total) => `已连接 ${connected} / ${total} 项`,
  moveHint: "移动",
  switchHint: "切换",
};

export function filterIntegrations(
  items: readonly IntegrationItem[],
  query: string,
): IntegrationItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...items];
  return items.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.domain.toLowerCase().includes(q),
  );
}

function partitionIntegrationGroups(
  items: readonly IntegrationItem[],
  initialGroups: ReadonlyMap<string, boolean>,
) {
  const connectedItems: IntegrationItem[] = [];
  const availableItems: IntegrationItem[] = [];
  for (const item of items) {
    if (initialGroups.get(item.id) ?? Boolean(item.connected)) connectedItems.push(item);
    else availableItems.push(item);
  }
  return { connectedItems, availableItems, flatVisible: [...connectedItems, ...availableItems] };
}
const TILE_TONE_CLASS: Record<IntegrationTone, string> = {
  brand: "text-signal-foreground shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]",
  light: "border border-border/85 bg-card text-foreground shadow-2xs",
  ink: "bg-foreground text-background",
};

function IntegrationTileBadge({
  item,
  size,
}: {
  item: Pick<IntegrationItem, "name" | "tone" | "color" | "icon">;
  size: "sm" | "lg";
}) {
  const tone: IntegrationTone = item.tone ?? (item.color ? "brand" : "light");
  const style =
    tone === "brand" ? { backgroundColor: item.color ?? "var(--ui-signal)" } : undefined;
  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        "inline-grid shrink-0 place-items-center",
        size === "sm" ? "size-6 rounded-[6px]" : "size-11 rounded-xl shadow-xs",
        TILE_TONE_CLASS[tone],
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center",
          size === "sm" ? "size-4" : "size-5",
        )}
      >
        {item.icon ?? <span className="text-xs font-semibold">{item.name.slice(0, 1)}</span>}
      </span>
    </span>
  );
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function useSearchShortcut(inputRef: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/") return;
      const isCmdSlash = event.metaKey || event.ctrlKey;
      if (!isCmdSlash && (event.altKey || isEditableTarget(event.target))) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inputRef]);
}

interface SearchKeyController {
  query: string;
  setQuery: (next: string) => void;
  flatVisible: readonly IntegrationItem[];
  activeItem: IntegrationItem | null;
  selectItem: (id: string) => void;
  toggleItem: (id: string) => void;
}

function stepSelection(ctrl: SearchKeyController, step: 1 | -1) {
  const { flatVisible, activeItem } = ctrl;
  if (flatVisible.length === 0) return;
  const idx = activeItem ? flatVisible.findIndex((item) => item.id === activeItem.id) : -1;
  const next = flatVisible[(idx + step + flatVisible.length) % flatVisible.length];
  if (next) ctrl.selectItem(next.id);
}

function handleEscapeOrBack(
  key: string,
  ctrl: SearchKeyController,
  onBack?: () => void,
  onClose?: () => void,
) {
  if (key === "Escape") {
    if (ctrl.query) ctrl.setQuery("");
    else onClose?.();
    return true;
  }
  if (key === "ArrowLeft" && !ctrl.query && onBack) {
    onBack();
    return true;
  }
  return false;
}

function handleSearchKeyDown(
  event: KeyboardEvent<HTMLInputElement>,
  ctrl: SearchKeyController,
  onBack?: () => void,
  onClose?: () => void,
) {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    stepSelection(ctrl, event.key === "ArrowDown" ? 1 : -1);
    return;
  }
  if (event.key === "Enter" && ctrl.activeItem) {
    event.preventDefault();
    ctrl.toggleItem(ctrl.activeItem.id);
    return;
  }
  if (handleEscapeOrBack(event.key, ctrl, onBack, onClose)) event.preventDefault();
}

interface IntegrationSearchBarProps {
  query: string;
  labels: IntegrationPickerLabels;
  inputRef: RefObject<HTMLInputElement | null>;
  onQueryChange: (next: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onBack?: () => void;
}

function IntegrationSearchBar({
  query,
  labels,
  inputRef,
  onQueryChange,
  onKeyDown,
  onBack,
}: IntegrationSearchBarProps) {
  return (
    <div data-slot="integration-picker-search" className={ipSearchBar}>
      {onBack && (
        <button type="button" aria-label={labels.backAria} onClick={onBack} className={ipBackBtn}>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
      )}
      <span className={ipContextPill}>{labels.contextPill}</span>
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={labels.searchPlaceholder}
        aria-label={labels.searchAria}
        className={ipSearchInput}
      />
      <kbd className={ipKbd}>⌘/</kbd>
    </div>
  );
}

function IntegrationListGroup({
  title,
  items,
  activeId,
  onSelect,
}: {
  title: string;
  items: readonly IntegrationItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
}) {
  const headingId = useId();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <p id={headingId} className={ipGroupTitle}>
        {title}
      </p>
      <ul className="m-0 grid list-none gap-0.5 p-0">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id} className="min-w-0">
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                data-selected={active ? "true" : "false"}
                onClick={() => onSelect(item.id)}
                className={ipListRow}
              >
                <IntegrationTileBadge item={item} size="sm" />
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-[13px] font-medium text-foreground">
                    {item.name}
                  </span>
                  <span className="truncate text-[11px] text-muted-foreground">
                    {item.category}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface IntegrationListPaneProps {
  connectedItems: readonly IntegrationItem[];
  availableItems: readonly IntegrationItem[];
  activeId: string | null;
  query: string;
  labels: IntegrationPickerLabels;
  onSelect: (id: string) => void;
}

function IntegrationListPane(p: IntegrationListPaneProps) {
  const isEmpty = p.connectedItems.length === 0 && p.availableItems.length === 0;
  return (
    <div data-slot="integration-picker-list" className={ipListPane}>
      {isEmpty ? (
        <p className="m-0 px-3 py-10 text-center text-xs text-muted-foreground">
          {p.labels.noMatches(p.query.trim())}
        </p>
      ) : (
        <div className="grid gap-1">
          <IntegrationListGroup
            title={p.labels.connectedGroup}
            items={p.connectedItems}
            activeId={p.activeId}
            onSelect={p.onSelect}
          />
          <IntegrationListGroup
            title={p.labels.availableGroup}
            items={p.availableItems}
            activeId={p.activeId}
            onSelect={p.onSelect}
          />
        </div>
      )}
    </div>
  );
}
const RINGS = [
  "size-[90px] border-border/65",
  "size-[146px] border-border/50",
  "size-[202px] border-border/35",
] as const;

interface IntegrationDetailPaneProps {
  item: IntegrationItem | null;
  connected: boolean;
  appName: string;
  appIcon?: ReactNode;
  action: IntegrationActionMode;
  labels: IntegrationPickerLabels;
  reducedMotion: boolean;
  onToggle: (id: string) => void;
  onExplore?: (id: string) => void;
}

type ActiveDetailProps = Omit<IntegrationDetailPaneProps, "item"> & { item: IntegrationItem };

function BannerRings({ connected, reducedMotion }: { connected: boolean; reducedMotion: boolean }) {
  return (
    <>
      {RINGS.map((cls) => (
        <span
          key={cls}
          aria-hidden="true"
          className={cn("pointer-events-none absolute rounded-full border", cls)}
        />
      ))}
      {connected &&
        (reducedMotion ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-[118px] rounded-full border border-signal/30"
          />
        ) : (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute size-[90px] rounded-full border border-signal/35"
            initial={{ scale: 0.9, opacity: 0.45 }}
            animate={{ scale: 2.25, opacity: 0 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
    </>
  );
}

function ConnectionBanner({ item, connected, appIcon, reducedMotion }: ActiveDetailProps) {
  const spring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 28 };
  const fade = reducedMotion ? { duration: 0 } : { duration: 0.16, ease: "easeOut" as const };
  return (
    <div data-slot="integration-picker-banner" className={ipBanner}>
      <BannerRings connected={connected} reducedMotion={reducedMotion} />
      <div className="relative z-10 flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="inline-grid size-11 shrink-0 place-items-center rounded-xl bg-foreground text-background shadow-xs"
        >
          <span className="inline-flex size-5 items-center justify-center">
            {appIcon ?? <DefaultAppIcon />}
          </span>
        </span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: connected ? 180 : 0 }}
          transition={spring}
          className={cn(
            "inline-flex size-6 items-center justify-center transition-colors",
            connected ? "text-signal" : "text-muted-foreground",
          )}
        >
          <ArrowLeftRight className="size-4" />
        </motion.span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.id}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
            transition={fade}
          >
            <IntegrationTileBadge item={item} size="lg" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function DetailHeader(p: ActiveDetailProps) {
  const thumbMove = p.reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 34 };
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="m-0 truncate text-sm leading-snug font-semibold text-foreground">
          {p.appName} + {p.item.name}
        </h3>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">{p.item.domain}</span>
          {p.connected && (
            <span className="inline-flex items-center rounded-md bg-success-soft px-1.5 py-0.5 text-[11px] font-medium text-success">
              {p.labels.connectedBadge}
            </span>
          )}
        </div>
      </div>
      {p.action === "explore" && (
        <button
          type="button"
          role="switch"
          aria-checked={p.connected}
          aria-label={p.labels.toggleAria(p.item.name)}
          onClick={() => p.onToggle(p.item.id)}
          className={cn(ipSwitchTrack, p.connected ? "bg-signal" : "bg-border-strong")}
        >
          <motion.span
            aria-hidden="true"
            animate={{ x: p.connected ? 14 : 0 }}
            transition={thumbMove}
            className="block size-3.5 rounded-full bg-card shadow-xs"
          />
        </button>
      )}
    </div>
  );
}

function DetailAction(p: ActiveDetailProps) {
  if (p.action === "connect") {
    return (
      <button
        type="button"
        onClick={() => p.onToggle(p.item.id)}
        className={p.connected ? ipExploreBtn : ipConnectPrimaryBtn}
      >
        {p.connected ? p.labels.disconnectAction : p.labels.connectAction}
      </button>
    );
  }
  return (
    <button type="button" onClick={() => p.onExplore?.(p.item.id)} className={ipExploreBtn}>
      <span>{p.labels.exploreAction}</span>
      <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}

function IntegrationDetailPane(p: IntegrationDetailPaneProps) {
  if (!p.item) {
    return (
      <div
        data-slot="integration-picker-detail"
        className="grid min-h-[200px] place-items-center p-4 text-center text-xs text-muted-foreground"
      >
        <p className="m-0">{p.labels.emptySelection}</p>
      </div>
    );
  }
  const active: ActiveDetailProps = { ...p, item: p.item };
  return (
    <div data-slot="integration-picker-detail" className={ipDetailPane}>
      <ConnectionBanner {...active} />
      <div aria-live="polite" className="mt-3.5 flex flex-1 flex-col">
        <DetailHeader {...active} />
        <p className="mt-3 mb-0 text-[13px] leading-relaxed text-muted-foreground">
          {p.item.description}
        </p>
        <ul className="mt-3 mb-0 grid list-none gap-1.5 p-0 text-[12.5px] text-foreground/90">
          {p.item.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Check
                className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3.5">
          <DetailAction {...active} />
        </div>
      </div>
    </div>
  );
}

function IntegrationFooterBar({
  connectedCount,
  totalCount,
  labels,
}: {
  connectedCount: number;
  totalCount: number;
  labels: IntegrationPickerLabels;
}) {
  return (
    <div data-slot="integration-picker-footer" className={ipFooter}>
      <output className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-[2px] bg-kept" />
        <span className="font-mono tabular-nums">
          {labels.connectedCount(connectedCount, totalCount)}
        </span>
      </output>
      <span className="hidden items-center gap-2.5 text-[11px] text-muted-foreground @min-[28rem]/ip:inline-flex">
        <span className="inline-flex items-center gap-1">
          <kbd className={ipKbd}>↑</kbd>
          <kbd className={ipKbd}>↓</kbd>
          <span>{labels.moveHint}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <kbd className={ipKbd}>↵</kbd>
          <span>{labels.switchHint}</span>
        </span>
      </span>
    </div>
  );
}
const EMPTY_INTEGRATIONS: readonly IntegrationItem[] = [];

function stripPickerProps<TSource>(props: IntegrationPickerProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _t,
    selectedId: _si,
    defaultSelected: _ds,
    onSelectChange: _os,
    onToggle: _ot,
    onExplore: _oe,
    onBack: _ob,
    onClose: _oc,
    action: _ac,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useIntegrationPickerState(
  props: IntegrationPickerBaseProps,
  integrations: readonly IntegrationItem[],
) {
  // 保持会话初始分组归属，切换连接开关时条目不跨组跳动
  const [initialGroups] = useState<ReadonlyMap<string, boolean>>(
    () => new Map(integrations.map((item) => [item.id, Boolean(item.connected)])),
  );
  const [overrides, setOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const [query, setQuery] = useState("");
  const [innerId, setInnerId] = useState(() => props.defaultSelected ?? integrations[0]?.id ?? "");

  const isConnected = (item: IntegrationItem) => overrides.get(item.id) ?? Boolean(item.connected);
  const filtered = useMemo(() => filterIntegrations(integrations, query), [integrations, query]);
  const groups = useMemo(
    () => partitionIntegrationGroups(filtered, initialGroups),
    [filtered, initialGroups],
  );
  const rawId = props.selectedId ?? innerId;
  const activeItem =
    groups.flatVisible.find((item) => item.id === rawId) ?? groups.flatVisible[0] ?? null;

  const selectItem = (id: string) => {
    if (props.selectedId === undefined) setInnerId(id);
    props.onSelectChange?.(id);
  };
  const toggleItem = (id: string) => {
    const target = integrations.find((item) => item.id === id);
    if (!target) return;
    const next = !isConnected(target);
    setOverrides((prev) => new Map(prev).set(id, next));
    props.onToggle?.(id, next);
  };
  const connectedCount = integrations.filter(isConnected).length;
  return {
    query,
    setQuery,
    ...groups,
    activeItem,
    isConnected,
    connectedCount,
    selectItem,
    toggleItem,
  };
}

function resolvePickerView<TSource>(
  props: IntegrationPickerProps<TSource>,
  adapted: IntegrationPickerData | undefined,
): { data: IntegrationPickerData | undefined; status: DataStatus } {
  const useDefaults =
    adapted === undefined &&
    props.data === undefined &&
    props.adapter === undefined &&
    props.status === undefined;
  const data = adapted ?? (useDefaults ? DEFAULT_INTEGRATION_PICKER_DATA : undefined);
  const items = data?.integrations ?? EMPTY_INTEGRATIONS;
  return { data, status: resolveDataStatus(props.status, items.length === 0) };
}

interface SettledProps {
  props: IntegrationPickerBaseProps;
  data: IntegrationPickerData;
  labels: IntegrationPickerLabels;
  reducedMotion: boolean;
}

function IntegrationPickerSettled({ props, data, labels, reducedMotion }: SettledProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const state = useIntegrationPickerState(props, data.integrations);
  useSearchShortcut(inputRef);

  return (
    <>
      <div className={ipSurfaceCard}>
        <IntegrationSearchBar
          query={state.query}
          labels={labels}
          inputRef={inputRef}
          onQueryChange={state.setQuery}
          onKeyDown={(event) => handleSearchKeyDown(event, state, props.onBack, props.onClose)}
          onBack={props.onBack}
        />
        <div className={ipSplitBody}>
          <IntegrationListPane
            connectedItems={state.connectedItems}
            availableItems={state.availableItems}
            activeId={state.activeItem?.id ?? null}
            query={state.query}
            labels={labels}
            onSelect={state.selectItem}
          />
          <IntegrationDetailPane
            item={state.activeItem}
            connected={state.activeItem ? state.isConnected(state.activeItem) : false}
            appName={data.appName ?? DEFAULT_APP_NAME}
            appIcon={data.appIcon}
            action={props.action ?? "explore"}
            labels={labels}
            reducedMotion={reducedMotion}
            onToggle={state.toggleItem}
            onExplore={props.onExplore}
          />
        </div>
      </div>
      <IntegrationFooterBar
        connectedCount={state.connectedCount}
        totalCount={data.integrations.length}
        labels={labels}
      />
    </>
  );
}

function StatusCard({
  titleId,
  headingText,
  status,
  props,
  labels,
}: {
  titleId: string;
  headingText: ReactNode;
  status: DataStatus;
  props: IntegrationPickerBaseProps;
  labels: IntegrationPickerLabels;
}) {
  return (
    <div className={cn(ipSurfaceCard, "p-4")}>
      <h2 id={titleId} className="m-0 mb-3 text-sm font-semibold text-foreground">
        {headingText}
      </h2>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      />
    </div>
  );
}

export function IntegrationPicker<TSource = IntegrationPickerData>(
  props: IntegrationPickerProps<TSource>,
) {
  const { data, status } = resolvePickerView(props, useAdaptedData(props));
  const reducedMotion = Boolean(useReducedMotion());
  const titleId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_INTEGRATION_PICKER_LABELS, ...props.labels }),
    [props.labels],
  );
  const headingText = props.title ?? labels.defaultTitle;

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="integration-picker"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(ipRoot, props.className)}
      {...stripPickerProps(props)}
    >
      {status === "success" && data ? (
        <>
          <h2 id={titleId} className="sr-only">
            {headingText}
          </h2>
          <IntegrationPickerSettled
            props={props}
            data={data}
            labels={labels}
            reducedMotion={reducedMotion}
          />
        </>
      ) : (
        <StatusCard
          titleId={titleId}
          headingText={headingText}
          status={status}
          props={props}
          labels={labels}
        />
      )}
    </section>
  );
}
