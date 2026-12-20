"use client";

/**
 * FolderTabCard：立体多层文件夹标签切换卡片。
 * 结合几何咬合文件夹页签、共享 layoutId 过渡与底部等宽指标区，支持键盘方向键导航与细分隔徽标。
 */
import { cn } from "@matt-ui/utils";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type {
  FolderTabCardProps,
  FolderTabCardVariant,
  FolderTabItem,
} from "./folder-tab-card.types.js";
import {
  DEFAULT_FOLDER_TAB_CARD_LABELS,
  FOLDER_BADGE_ACTIVE,
  FOLDER_BADGE_INACTIVE,
  FOLDER_CONTENT_SPRING,
  FOLDER_PANEL_VARIANTS,
  FOLDER_SHELL_BASE,
  FOLDER_SHELL_VARIANTS,
  FOLDER_TAB_BUTTON_BASE,
  FOLDER_TAB_SPRING,
} from "./folder-tab-card.variants.js";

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
