// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
import { AlertTriangle, Lock, LockOpen, OctagonAlert, Sparkles } from "lucide-react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  type Transition,
  useReducedMotion,
} from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const autonomyCardClass = () =>
  cn(
    "@container w-full max-w-[400px] overflow-hidden rounded-[10px]",
    "bg-card text-card-foreground border border-border shadow-sm",
  );

export const autonomyLevelButtonClass = (active: boolean) =>
  cn(
    "relative min-w-0 flex-1 cursor-pointer rounded-md border px-1.5 py-[3px] text-center text-xs font-medium leading-[18px] whitespace-nowrap",
    "transition-[color,background-color,box-shadow,border-color] duration-(--ui-duration-fast) @min-[340px]:px-2",
    "has-[:focus-visible]:outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-1 has-[:focus-visible]:ring-offset-card",
    active
      ? "border-border bg-card text-foreground shadow-xs"
      : "border-transparent bg-muted text-muted-foreground hover:bg-accent hover:text-foreground",
  );

export const autonomyRiskStyles = {
  risky: {
    label: "风险",
    badge: "bg-warning/15 text-warning",
  },
  destructive: {
    label: "破坏性",
    badge: "bg-destructive/10 text-destructive",
  },
} as const;

export const autonomyPinClass = (pinned: boolean) =>
  cn(
    "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md",
    "transition-[opacity,color,background-color] duration-(--ui-duration-fast)",
    "focus-visible:opacity-100 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    pinned
      ? "opacity-100 text-muted-foreground hover:bg-accent/70 hover:text-foreground"
      : "opacity-0 text-muted-foreground/75 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 hover:bg-accent/70 hover:text-foreground",
  );

export const AUTONOMY_ROW_SPRING: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.85,
};

export const AUTONOMY_ROLL_TRANSITION: Transition = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1],
};
export type AutonomyLevel = 0 | 1 | 2;

export type AgentActionRisk = "safe" | "risky" | "destructive";

export interface AutonomyDialItem {
  id: string;
  label: string;
  detail?: string;
  risk: AgentActionRisk;
  icon?: ReactNode;
}

export type AgentAction = AutonomyDialItem;

export type AutonomyDialData = readonly AutonomyDialItem[];

export interface AutonomyDialLabels extends DataStateLabels {
  title: string;
  subtitle: string;
  levelGroup: string;
  levelAlwaysAsk: string;
  levelAlwaysAskDesc: string;
  levelAskRisky: string;
  levelAskRiskyDesc: string;
  levelFullAuto: string;
  levelFullAutoDesc: string;
  autoHeading: string;
  autoEmpty: string;
  askHeading: string;
  askEmpty: string;
  riskRisky: string;
  riskDestructive: string;
  pinAction: (label: string) => string;
  unpinAction: (label: string) => string;
  summary: (levelLabel: string, autoCount: number, askCount: number) => string;
}

export interface AutonomyDialBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  level?: AutonomyLevel;
  defaultLevel?: AutonomyLevel;
  onLevelChange?: (level: AutonomyLevel) => void;
  pinned?: readonly string[];
  defaultPinned?: readonly string[];
  onPinnedChange?: (pinned: string[]) => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  labels?: Partial<AutonomyDialLabels>;
}

export type AutonomyDialProps<TSource = AutonomyDialData> = AutonomyDialBaseProps &
  DataSourceProps<AutonomyDialData, TSource>;
interface AutonomyLevelSpec {
  value: AutonomyLevel;
  label: string;
  description: string;
}

export const DEFAULT_AUTONOMY_DIAL_LABELS: AutonomyDialLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可配置的操作权限",
  title: "智能体权限",
  subtitle: "可在不询问的情况下执行的操作",
  levelGroup: "自主度",
  levelAlwaysAsk: "始终询问",
  levelAlwaysAskDesc: "所有操作执行前都需要你的确认",
  levelAskRisky: "风险时询问",
  levelAskRiskyDesc: "安全操作自主执行，有风险操作等待确认",
  levelFullAuto: "全自动",
  levelFullAutoDesc: "除已锁定项外，全部操作自主执行",
  autoHeading: "自主执行",
  autoEmpty: "所有操作均会先向你确认",
  askHeading: "先询问你",
  askEmpty: "所有操作均由智能体自主执行",
  riskRisky: "风险",
  riskDestructive: "破坏性",
  pinAction: (label) => `锁定为始终询问：${label}`,
  unpinAction: (label) => `${label}：已锁定为始终询问，点击解锁`,
  summary: (levelLabel, autoCount, askCount) =>
    `${levelLabel}：${autoCount} 项自主执行，${askCount} 项先询问你`,
};

function resolveAutonomyLevels(labels: AutonomyDialLabels): readonly AutonomyLevelSpec[] {
  return [
    { value: 0, label: labels.levelAlwaysAsk, description: labels.levelAlwaysAskDesc },
    { value: 1, label: labels.levelAskRisky, description: labels.levelAskRiskyDesc },
    { value: 2, label: labels.levelFullAuto, description: labels.levelFullAutoDesc },
  ];
}

function clampAutonomyLevel(level: number): AutonomyLevel {
  if (level <= 0) return 0;
  if (level >= 2) return 2;
  return 1;
}

function nextAutonomyLevel(current: AutonomyLevel, key: string): AutonomyLevel | null {
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return clampAutonomyLevel(current - 1);
  }
  if (key === "ArrowRight" || key === "ArrowDown") {
    return clampAutonomyLevel(current + 1);
  }
  if (key === "Home") return 0;
  if (key === "End") return 2;
  return null;
}

function runsOnItsOwn(
  action: AutonomyDialItem,
  level: AutonomyLevel,
  pinnedSet: ReadonlySet<string>,
): boolean {
  if (pinnedSet.has(action.id)) return false;
  if (level === 2) return true;
  if (level === 1) return action.risk === "safe";
  return false;
}

function partitionActions(
  actions: readonly AutonomyDialItem[],
  level: AutonomyLevel,
  pinnedSet: ReadonlySet<string>,
): { auto: AutonomyDialItem[]; ask: AutonomyDialItem[] } {
  const auto: AutonomyDialItem[] = [];
  const ask: AutonomyDialItem[] = [];
  for (const action of actions) {
    if (runsOnItsOwn(action, level, pinnedSet)) {
      auto.push(action);
    } else {
      ask.push(action);
    }
  }
  return { auto, ask };
}

function togglePinnedId(current: readonly string[], id: string): string[] {
  if (current.includes(id)) {
    return current.filter((item) => item !== id);
  }
  return [...current, id];
}

function autonomySummary(
  level: AutonomyLevel,
  autoCount: number,
  askCount: number,
  labels: AutonomyDialLabels = DEFAULT_AUTONOMY_DIAL_LABELS,
): string {
  const levels = resolveAutonomyLevels(labels);
  const label = levels[level]?.label ?? "";
  return labels.summary(label, autoCount, askCount);
}
interface DialLevelControlProps {
  name: string;
  level: AutonomyLevel;
  descId: string;
  labels: AutonomyDialLabels;
  onSelect: (level: AutonomyLevel) => void;
}

function DialLevelOption({
  item,
  name,
  checked,
  inputRef,
  onSelect,
  onKeyDown,
}: {
  item: ReturnType<typeof resolveAutonomyLevels>[number];
  name: string;
  checked: boolean;
  inputRef: (node: HTMLInputElement | null) => void;
  onSelect: (level: AutonomyLevel) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) {
  return (
    <label
      data-slot="autonomy-level"
      data-level={item.value}
      data-checked={checked ? "true" : "false"}
      className={autonomyLevelButtonClass(checked)}
    >
      <input
        ref={inputRef}
        type="radio"
        name={name}
        value={item.value}
        checked={checked}
        className="sr-only"
        onChange={() => onSelect(item.value)}
        onKeyDown={onKeyDown}
      />
      <span>{item.label}</span>
    </label>
  );
}

function DialLevelControl({ name, level, descId, labels, onSelect }: DialLevelControlProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const levels = resolveAutonomyLevels(labels);
  const activeSpec = levels[level] ?? levels[1]!;

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const target = nextAutonomyLevel(level, event.key);
    if (target === null) return;
    event.preventDefault();
    if (target !== level) onSelect(target);
    inputsRef.current[target]?.focus();
  }

  return (
    <div data-slot="autonomy-level-control" className="border-b border-border px-4 pt-4 pb-4">
      <fieldset
        aria-describedby={descId}
        className="m-0 flex min-w-0 gap-1 border-0 p-0 @min-[340px]:gap-2"
      >
        <legend className="sr-only">{labels.levelGroup}</legend>
        {levels.map((item, idx) => (
          <DialLevelOption
            key={item.value}
            item={item}
            name={name}
            checked={item.value === level}
            inputRef={(node) => {
              inputsRef.current[idx] = node;
            }}
            onSelect={onSelect}
            onKeyDown={handleKeyDown}
          />
        ))}
      </fieldset>
      <span id={descId} className="sr-only">
        {activeSpec.description}
      </span>
    </div>
  );
}

function DialCount({ value, reduced }: { value: number; reduced: boolean }) {
  const [prev, setPrev] = useState(value);
  const [dir, setDir] = useState(1);

  if (value !== prev) {
    setDir(value > prev ? 1 : -1);
    setPrev(value);
  }

  return (
    <span
      data-slot="autonomy-count"
      className="relative inline-flex h-[18px] min-w-[18px] items-center justify-center overflow-hidden rounded-[4px] bg-card px-1 text-[10px] font-medium leading-4 tabular-nums text-muted-foreground shadow-2xs ring-1 ring-border"
    >
      {reduced ? (
        <span>{value}</span>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: dir * 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: dir * -10, opacity: 0 }}
            transition={AUTONOMY_ROLL_TRANSITION}
            className="block"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      )}
    </span>
  );
}

function DialRiskBadge({
  risk,
  labels,
}: {
  risk: AutonomyDialItem["risk"];
  labels: AutonomyDialLabels;
}) {
  if (risk === "safe") return null;
  const spec = autonomyRiskStyles[risk];
  const Icon = risk === "destructive" ? OctagonAlert : AlertTriangle;
  const text = risk === "destructive" ? labels.riskDestructive : labels.riskRisky;

  return (
    <span
      data-slot="autonomy-risk"
      data-risk={risk}
      className={`inline-flex h-[18px] shrink-0 items-center gap-[3px] rounded-[4px] pr-1.5 pl-1 text-[11px] font-medium leading-4 ${spec.badge}`}
    >
      <Icon className="size-3 shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}

function DialPinButton({
  label,
  pinned,
  labels,
  onClick,
}: {
  label: string;
  pinned: boolean;
  labels: AutonomyDialLabels;
  onClick: () => void;
}) {
  const ariaLabel = pinned ? labels.unpinAction(label) : labels.pinAction(label);

  return (
    <button
      type="button"
      aria-pressed={pinned}
      aria-label={ariaLabel}
      data-slot="autonomy-pin"
      className={autonomyPinClass(pinned)}
      onClick={onClick}
    >
      {pinned ? (
        <Lock className="size-3.5" aria-hidden="true" />
      ) : (
        <LockOpen className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}

interface DialActionRowProps {
  action: AutonomyDialItem;
  pinned: boolean;
  reduced: boolean;
  labels: AutonomyDialLabels;
  onTogglePin: (id: string) => void;
}

function DialActionRow({ action, pinned, reduced, labels, onTogglePin }: DialActionRowProps) {
  return (
    <motion.li
      layout={reduced ? false : "position"}
      layoutId={reduced ? undefined : `autonomy-row-${action.id}`}
      transition={AUTONOMY_ROW_SPRING}
      data-slot="autonomy-row"
      data-action-id={action.id}
      data-pinned={pinned ? "true" : "false"}
      className="group relative flex min-h-8 items-center gap-3 rounded-md bg-card px-1.5 py-1 transition-colors hover:bg-muted/55 [@media(hover:none)]:min-h-10"
    >
      <span
        aria-hidden="true"
        className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
      >
        {action.icon ?? <Sparkles className="size-3.5" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[13px] leading-5 text-foreground">{action.label}</span>
          <DialRiskBadge risk={action.risk} labels={labels} />
        </div>
        {action.detail ? (
          <span
            data-slot="autonomy-detail"
            className="hidden truncate text-xs leading-4 text-muted-foreground @min-[340px]:block"
          >
            {action.detail}
          </span>
        ) : null}
      </div>
      <DialPinButton
        label={action.label}
        pinned={pinned}
        labels={labels}
        onClick={() => onTogglePin(action.id)}
      />
    </motion.li>
  );
}

interface DialActionGroupProps {
  headId: string;
  heading: string;
  emptyText: string;
  actions: readonly AutonomyDialItem[];
  pinnedSet: ReadonlySet<string>;
  reduced: boolean;
  labels: AutonomyDialLabels;
  onTogglePin: (id: string) => void;
}

function DialActionGroup({
  headId,
  heading,
  emptyText,
  actions,
  pinnedSet,
  reduced,
  labels,
  onTogglePin,
}: DialActionGroupProps) {
  return (
    <fieldset
      aria-labelledby={headId}
      data-slot="autonomy-group"
      className="m-0 min-w-0 border-0 p-0"
    >
      <div className="mx-1.5 mb-1 flex items-center gap-1.5 text-xs leading-4 text-muted-foreground">
        <span id={headId}>{heading}</span>
        <DialCount value={actions.length} reduced={reduced} />
      </div>

      {actions.length === 0 ? (
        <div
          data-slot="autonomy-empty"
          className="mx-1 rounded-md bg-muted/65 px-3 py-2 text-center text-xs leading-4 text-muted-foreground"
        >
          {emptyText}
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {actions.map((action) => (
            <DialActionRow
              key={action.id}
              action={action}
              pinned={pinnedSet.has(action.id)}
              reduced={reduced}
              labels={labels}
              onTogglePin={onTogglePin}
            />
          ))}
        </ul>
      )}
    </fieldset>
  );
}
const NO_ACTIONS: readonly AutonomyDialItem[] = [];

function nativeDivProps<TSource>(props: AutonomyDialProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    level: _level,
    defaultLevel: _defaultLevel,
    onLevelChange: _onLevelChange,
    pinned: _pinned,
    defaultPinned: _defaultPinned,
    onPinnedChange: _onPinnedChange,
    title: _title,
    subtitle: _subtitle,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useAutonomyState({
  level: controlledLevel,
  defaultLevel = 1,
  onLevelChange,
  pinned: controlledPinned,
  defaultPinned = [],
  onPinnedChange,
}: Pick<
  AutonomyDialBaseProps,
  "level" | "defaultLevel" | "onLevelChange" | "pinned" | "defaultPinned" | "onPinnedChange"
>) {
  const [innerLevel, setInnerLevel] = useState<AutonomyLevel>(defaultLevel);
  const [innerPinned, setInnerPinned] = useState<readonly string[]>(defaultPinned);
  const level = controlledLevel ?? innerLevel;
  const pinned = controlledPinned ?? innerPinned;
  const pinnedSet = useMemo(() => new Set(pinned), [pinned]);

  function selectLevel(next: AutonomyLevel) {
    if (controlledLevel === undefined) setInnerLevel(next);
    onLevelChange?.(next);
  }

  function togglePin(id: string) {
    const next = togglePinnedId(pinned, id);
    if (controlledPinned === undefined) setInnerPinned(next);
    onPinnedChange?.(next);
  }

  return { level, pinnedSet, selectLevel, togglePin };
}

function DialHeader({
  titleId,
  title,
  subtitle,
}: {
  titleId: string;
  title: ReactNode;
  subtitle?: ReactNode;
}) {
  return (
    <div data-slot="autonomy-header" className="flex items-start gap-2.5 px-4 pt-4">
      <Sparkles className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div id={titleId} className="text-[13px] font-medium leading-5 text-foreground">
          {title}
        </div>
        {subtitle ? (
          <p className="m-0 text-xs leading-4 text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

function DialGroups({
  baseId,
  auto,
  ask,
  pinnedSet,
  reduced,
  labels,
  onTogglePin,
}: {
  baseId: string;
  auto: readonly AutonomyDialItem[];
  ask: readonly AutonomyDialItem[];
  pinnedSet: ReadonlySet<string>;
  reduced: boolean;
  labels: AutonomyDialLabels;
  onTogglePin: (id: string) => void;
}) {
  return (
    <LayoutGroup id={`${baseId}-group`}>
      <div className="flex flex-col gap-3.5">
        <DialActionGroup
          headId={`${baseId}-auto`}
          heading={labels.autoHeading}
          emptyText={labels.autoEmpty}
          actions={auto}
          pinnedSet={pinnedSet}
          reduced={reduced}
          labels={labels}
          onTogglePin={onTogglePin}
        />
        <DialActionGroup
          headId={`${baseId}-ask`}
          heading={labels.askHeading}
          emptyText={labels.askEmpty}
          actions={ask}
          pinnedSet={pinnedSet}
          reduced={reduced}
          labels={labels}
          onTogglePin={onTogglePin}
        />
      </div>
    </LayoutGroup>
  );
}

function DialBody(p: {
  props: AutonomyDialBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  baseId: string;
  auto: readonly AutonomyDialItem[];
  ask: readonly AutonomyDialItem[];
  pinnedSet: ReadonlySet<string>;
  reduced: boolean;
  labels: AutonomyDialLabels;
  onTogglePin: (id: string) => void;
}) {
  return (
    <div data-slot="autonomy-body" className="px-2.5 pt-3.5 pb-3">
      <DataState
        status={p.status}
        error={p.props.error}
        onRetry={p.props.onRetry}
        loadingState={p.props.loadingState}
        emptyState={p.props.emptyState}
        errorState={p.props.errorState}
        labels={p.labels}
        skeletonRows={4}
      >
        <DialGroups
          baseId={p.baseId}
          auto={p.auto}
          ask={p.ask}
          pinnedSet={p.pinnedSet}
          reduced={p.reduced}
          labels={p.labels}
          onTogglePin={p.onTogglePin}
        />
      </DataState>
    </div>
  );
}

export function AutonomyDial<TSource = AutonomyDialData>(allProps: AutonomyDialProps<TSource>) {
  const actions = useAdaptedData(allProps) ?? NO_ACTIONS;
  const status = resolveDataStatus(allProps.status, actions.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AUTONOMY_DIAL_LABELS, ...allProps.labels }),
    [allProps.labels],
  );
  const reduced = Boolean(useReducedMotion());
  const baseId = useId();
  const state = useAutonomyState(allProps);
  const { auto, ask } = useMemo(
    () => partitionActions(actions, state.level, state.pinnedSet),
    [actions, state.level, state.pinnedSet],
  );
  const titleId = `${baseId}-title`;
  const subtitle = allProps.subtitle === undefined ? labels.subtitle : allProps.subtitle;

  return (
    <div
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="autonomy-dial"
      data-status={status}
      className={cn(autonomyCardClass(), allProps.className)}
      {...nativeDivProps(allProps)}
    >
      <DialHeader titleId={titleId} title={allProps.title ?? labels.title} subtitle={subtitle} />
      <DialLevelControl
        name={`${baseId}-level`}
        level={state.level}
        descId={`${baseId}-desc`}
        labels={labels}
        onSelect={state.selectLevel}
      />
      <DialBody
        {...{ status, baseId, auto, ask, reduced, labels }}
        props={allProps}
        pinnedSet={state.pinnedSet}
        onTogglePin={state.togglePin}
      />
      {status === "success" && (
        <output aria-live="polite" aria-atomic="true" className="sr-only">
          {autonomySummary(state.level, auto.length, ask.length, labels)}
        </output>
      )}
    </div>
  );
}
