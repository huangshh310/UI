// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * FolderTabCard：立体多层文件夹标签切换卡片。
 * 结合几何咬合文件夹页签、共享 layoutId 过渡与底部等宽指标区，支持键盘方向键导航与细分隔徽标。
 */

import { cn } from "@/lib/utils";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const FOLDER_TAB_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.75,
};

export const FOLDER_CONTENT_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.72,
};

export const FOLDER_SHELL_BASE =
  "w-full max-w-md overflow-hidden rounded-[24px] border border-solid p-1.5";

export const FOLDER_SHELL_VARIANTS: Record<FolderTabCardVariant, string> = {
  default: "border-border/85 bg-secondary/90 shadow-sm dark:bg-secondary/75",
  elevated:
    "border-border/80 bg-muted shadow-md dark:border-foreground/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_12px_30px_-12px_rgba(0,0,0,0.48)]",
  tinted: "border-signal/22 bg-signal/[0.06] shadow-sm dark:border-signal/28 dark:bg-signal/[0.11]",
};

export const FOLDER_PANEL_VARIANTS: Record<FolderTabCardVariant, string> = {
  default: "border-border/80 bg-card shadow-xs",
  elevated: "border-border/75 bg-card shadow-sm dark:border-foreground/[0.08]",
  tinted: "border-signal/18 bg-card shadow-xs dark:border-signal/24",
};

export const FOLDER_BADGE_ACTIVE: Record<FolderTabCardVariant, string> = {
  default: "text-foreground",
  elevated: "text-foreground",
  tinted: "text-info",
};

export const FOLDER_BADGE_INACTIVE = "text-muted-foreground";

export const FOLDER_TAB_BUTTON_BASE =
  "relative inline-flex cursor-pointer items-center gap-1.5 rounded-t-[14px] border-0 bg-transparent px-3.5 py-2 font-sans text-xs font-medium tracking-[-0.01em] whitespace-nowrap transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-3.5 [&_svg]:shrink-0";

/** 组件内部生成的默认文案 */
export const DEFAULT_FOLDER_TAB_CARD_LABELS: FolderTabCardLabels = {
  tabList: "文件夹标签",
};
/** 文件夹卡片外框与材质变体 */
export type FolderTabCardVariant = "default" | "elevated" | "tinted";

export interface FolderTabItem {
  /** 标签唯一标识 */
  id: string;
  /** 标签标题 */
  label: string;
  /** 底部突出展示的等宽统计指标 */
  metric?: string;
  /** 统计指标辅助说明 */
  caption?: string;
  /** 可选标签前置图标 */
  icon?: ReactNode;
  /** 可选标签右侧徽标文本（如 NEW、46） */
  badge?: string;
  /** 标签对应的主体内容 */
  content: ReactNode;
}

/** 组件内部生成的全部文案 */
export interface FolderTabCardLabels {
  /** 标签列表的无障碍名称 */
  tabList: string;
}

export interface FolderTabCardProps extends Omit<ComponentProps<"div">, "children"> {
  /** 文件夹标签页数组 */
  tabs: FolderTabItem[];
  /** 受控的当前激活项 id */
  activeTab?: string;
  /** 非受控的初始激活项 id，默认第一项 */
  defaultActiveTab?: string;
  /** 激活项变化时调用，参数为新激活项 id */
  onActiveTabChange?: (tabId: string) => void;
  /** 材质与层级风格：默认 / 抬升 / 钴蓝微染 */
  variant?: FolderTabCardVariant;
  /** 覆盖组件内部文案 */
  labels?: Partial<FolderTabCardLabels>;
}
const ActiveTabSurface = ({ uid, reduced }: { uid: string; reduced: boolean }) => (
  <motion.span
    data-slot="folder-tab-active-surface"
    layoutId={`folder-tab-${uid}`}
    transition={reduced ? { duration: 0 } : FOLDER_TAB_SPRING}
    className="absolute inset-0 rounded-t-[12px] border border-b-0 border-solid border-border/85 bg-card shadow-[0_-1px_4px_rgba(0,0,0,0.03)]"
  />
);

interface FolderTabButtonProps {
  tab: FolderTabItem;
  selected: boolean;
  uid: string;
  variant: FolderTabCardVariant;
  reduced: boolean;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  setButtonRef: (el: HTMLButtonElement | null) => void;
}

const FolderTabButton = ({
  tab,
  selected,
  uid,
  variant,
  reduced,
  onSelect,
  onKeyDown,
  setButtonRef,
}: FolderTabButtonProps) => (
  <button
    ref={setButtonRef}
    id={`folder-tab-${uid}-${tab.id}`}
    role="tab"
    type="button"
    aria-selected={selected}
    aria-controls={`folder-panel-${uid}`}
    tabIndex={selected ? 0 : -1}
    onClick={onSelect}
    onKeyDown={onKeyDown}
    className={cn(
      FOLDER_TAB_BUTTON_BASE,
      selected ? "z-20 text-foreground" : "z-0 text-muted-foreground hover:text-foreground",
    )}
  >
    {selected && <ActiveTabSurface uid={uid} reduced={reduced} />}
    <span data-slot="folder-tab-label" className="relative z-10 inline-flex items-center gap-1.5">
      {tab.icon && (
        <span aria-hidden="true" className="inline-flex items-center">
          {tab.icon}
        </span>
      )}
      <span>{tab.label}</span>
      {tab.badge && (
        <span
          data-slot="folder-tab-badge"
          className={cn(
            "ml-0.5 border-l border-solid border-border/70 pl-1.5 font-mono text-[10px] leading-tight font-medium",
            selected ? FOLDER_BADGE_ACTIVE[variant] : FOLDER_BADGE_INACTIVE,
          )}
        >
          {tab.badge}
        </span>
      )}
    </span>
  </button>
);

const resolveNextIndex = (key: string, current: number, total: number): number | null => {
  if (key === "ArrowRight") return (current + 1) % total;
  if (key === "ArrowLeft") return (current + total - 1) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

interface TabBarProps {
  tabs: FolderTabItem[];
  activeId: string;
  uid: string;
  variant: FolderTabCardVariant;
  reduced: boolean;
  label: string;
  onSelect: (id: string) => void;
}

const TabBar = ({ tabs, activeId, uid, variant, reduced, label, onSelect }: TabBarProps) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const current = tabs.findIndex((t) => t.id === activeId);
    const nextIdx = resolveNextIndex(event.key, current, tabs.length);
    if (nextIdx === null) return;
    const target = tabs[nextIdx];
    if (!target) return;
    event.preventDefault();
    onSelect(target.id);
    refs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      data-slot="folder-tab-list"
      className="flex items-end gap-1 overflow-x-auto px-1.5 pt-0.5"
    >
      {tabs.map((tab, idx) => (
        <FolderTabButton
          key={tab.id}
          tab={tab}
          selected={tab.id === activeId}
          uid={uid}
          variant={variant}
          reduced={reduced}
          onSelect={() => onSelect(tab.id)}
          onKeyDown={handleKeyDown}
          setButtonRef={(el) => {
            refs.current[idx] = el;
          }}
        />
      ))}
    </div>
  );
};

const TabMetricFooter = ({ active }: { active: FolderTabItem }) => (
  <div
    data-slot="folder-tab-metric"
    className="flex items-end gap-3 border-t border-solid border-border/75 pt-3.5"
  >
    <div>
      {active.metric && (
        <p className="m-0 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {active.metric}
        </p>
      )}
      {active.caption && (
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">{active.caption}</p>
      )}
    </div>
  </div>
);

const TabBody = ({ active, reduced }: { active: FolderTabItem; reduced: boolean }) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.div
      key={active.id}
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? undefined : { opacity: 0, y: -4 }}
      transition={reduced ? { duration: 0 } : FOLDER_CONTENT_SPRING}
      className="relative z-10 flex flex-col gap-4"
    >
      <div className="text-[13px] leading-relaxed text-foreground">{active.content}</div>
      {(active.metric || active.caption) && <TabMetricFooter active={active} />}
    </motion.div>
  </AnimatePresence>
);

/** 激活项：受控时以 activeTab 为准，非受控时由内部状态维护 */
const useActiveTab = ({
  tabs,
  activeTab,
  defaultActiveTab,
  onActiveTabChange,
}: Pick<FolderTabCardProps, "tabs" | "activeTab" | "defaultActiveTab" | "onActiveTabChange">) => {
  const [internalId, setInternalId] = useState(defaultActiveTab ?? tabs[0]?.id ?? "");
  const currentId = activeTab ?? internalId;
  const select = (id: string) => {
    if (activeTab === undefined) setInternalId(id);
    onActiveTabChange?.(id);
  };
  return { active: tabs.find((t) => t.id === currentId) ?? tabs[0], select };
};

const FolderTabPanel = ({
  uid,
  active,
  variant,
  reduced,
}: {
  uid: string;
  active: FolderTabItem;
  variant: FolderTabCardVariant;
  reduced: boolean;
}) => (
  <div
    id={`folder-panel-${uid}`}
    role="tabpanel"
    data-slot="folder-tab-panel"
    aria-labelledby={`folder-tab-${uid}-${active.id}`}
    className={cn(
      "relative -mt-px overflow-hidden rounded-[18px] border border-solid p-5",
      FOLDER_PANEL_VARIANTS[variant],
    )}
  >
    <TabBody active={active} reduced={reduced} />
  </div>
);

export const FolderTabCard = ({
  tabs,
  activeTab,
  defaultActiveTab,
  onActiveTabChange,
  variant = "default",
  labels: labelsProp,
  className,
  ...rest
}: FolderTabCardProps) => {
  const uid = useId();
  const reduced = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_FOLDER_TAB_CARD_LABELS, ...labelsProp }),
    [labelsProp],
  );
  const { active, select } = useActiveTab({
    tabs,
    activeTab,
    defaultActiveTab,
    onActiveTabChange,
  });
  if (!active) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-slot="folder-tab-card"
        data-variant={variant}
        className={cn(FOLDER_SHELL_BASE, FOLDER_SHELL_VARIANTS[variant], className)}
        {...rest}
      >
        <TabBar
          tabs={tabs}
          activeId={active.id}
          uid={uid}
          variant={variant}
          reduced={reduced}
          label={labels.tabList}
          onSelect={select}
        />
        <FolderTabPanel uid={uid} active={active} variant={variant} reduced={reduced} />
      </div>
    </MotionConfig>
  );
};
