// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
    "transition-[color,background-color,box-shadow,border-color] duration-150 @min-[340px]:px-2",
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
    "transition-[opacity,color,background-color] duration-150",
    "focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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

export interface AgentAction {
  id: string;
  label: string;
  detail?: string;
  risk: AgentActionRisk;
  icon?: ReactNode;
}

export interface AutonomyDialProps extends Omit<ComponentProps<"div">, "children"> {
  actions: readonly AgentAction[];
  level?: AutonomyLevel;
  defaultLevel?: AutonomyLevel;
  onLevelChange?: (level: AutonomyLevel) => void;
  pinned?: readonly string[];
  defaultPinned?: readonly string[];
  onPinnedChange?: (pinned: string[]) => void;
  title?: string;
  subtitle?: string;
}
interface AutonomyLevelSpec {
  value: AutonomyLevel;
  label: string;
  description: string;
}

const AUTONOMY_LEVELS: readonly AutonomyLevelSpec[] = [
  {
    value: 0,
    label: "始终询问",
    description: "所有操作执行前都需要你的确认",
  },
  {
    value: 1,
    label: "风险时询问",
    description: "安全操作自主执行，有风险操作等待确认",
  },
  {
    value: 2,
    label: "全自动",
    description: "除已锁定项外，全部操作自主执行",
  },
];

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
  action: AgentAction,
  level: AutonomyLevel,
  pinnedSet: ReadonlySet<string>,
): boolean {
  if (pinnedSet.has(action.id)) return false;
  if (level === 2) return true;
  if (level === 1) return action.risk === "safe";
  return false;
}

function partitionActions(
  actions: readonly AgentAction[],
  level: AutonomyLevel,
  pinnedSet: ReadonlySet<string>,
): { auto: AgentAction[]; ask: AgentAction[] } {
  const auto: AgentAction[] = [];
  const ask: AgentAction[] = [];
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

function autonomySummary(level: AutonomyLevel, autoCount: number, askCount: number): string {
  const label = AUTONOMY_LEVELS[level]?.label ?? "";
  return `${label}：${autoCount} 项自主执行，${askCount} 项先询问你`;
}
interface DialLevelControlProps {
  name: string;
  level: AutonomyLevel;
  descId: string;
  onSelect: (level: AutonomyLevel) => void;
}

function DialLevelControl({ name, level, descId, onSelect }: DialLevelControlProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const activeSpec = AUTONOMY_LEVELS[level] ?? AUTONOMY_LEVELS[1]!;

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const target = nextAutonomyLevel(level, event.key);
    if (target === null) return;
    event.preventDefault();
    if (target !== level) onSelect(target);
    inputsRef.current[target]?.focus();
  }

  return (
    <div className="border-b border-border px-4 pt-4 pb-4">
      <fieldset
        aria-describedby={descId}
        className="m-0 flex min-w-0 gap-1 border-0 p-0 @min-[340px]:gap-2"
      >
        <legend className="sr-only">自主度</legend>
        {AUTONOMY_LEVELS.map((item, idx) => {
          const checked = item.value === level;
          return (
            <label
              key={item.value}
              data-slot="autonomy-level"
              data-level={item.value}
              data-checked={checked ? "true" : "false"}
              className={autonomyLevelButtonClass(checked)}
            >
              <input
                ref={(node) => {
                  inputsRef.current[idx] = node;
                }}
                type="radio"
                name={name}
                value={item.value}
                checked={checked}
                className="sr-only"
                onChange={() => onSelect(item.value)}
                onKeyDown={handleKeyDown}
              />
              <span>{item.label}</span>
            </label>
          );
        })}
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

function DialRiskBadge({ risk }: { risk: AgentAction["risk"] }) {
  if (risk === "safe") return null;
  const spec = autonomyRiskStyles[risk];
  const Icon = risk === "destructive" ? OctagonAlert : AlertTriangle;

  return (
    <span
      data-slot="autonomy-risk"
      data-risk={risk}
      className={`inline-flex h-[18px] shrink-0 items-center gap-[3px] rounded-[4px] pr-1.5 pl-1 text-[11px] font-medium leading-4 ${spec.badge}`}
    >
      <Icon className="size-3 shrink-0" aria-hidden="true" />
      <span>{spec.label}</span>
    </span>
  );
}

function DialPinButton({
  label,
  pinned,
  onClick,
}: {
  label: string;
  pinned: boolean;
  onClick: () => void;
}) {
  const ariaLabel = pinned ? `${label}：已锁定为始终询问，点击解锁` : `锁定为始终询问：${label}`;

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
  action: AgentAction;
  pinned: boolean;
  reduced: boolean;
  onTogglePin: (id: string) => void;
}

function DialActionRow({ action, pinned, reduced, onTogglePin }: DialActionRowProps) {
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
          <DialRiskBadge risk={action.risk} />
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
      <DialPinButton label={action.label} pinned={pinned} onClick={() => onTogglePin(action.id)} />
    </motion.li>
  );
}

interface DialActionGroupProps {
  headId: string;
  heading: string;
  emptyText: string;
  actions: readonly AgentAction[];
  pinnedSet: ReadonlySet<string>;
  reduced: boolean;
  onTogglePin: (id: string) => void;
}

function DialActionGroup({
  headId,
  heading,
  emptyText,
  actions,
  pinnedSet,
  reduced,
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
              onTogglePin={onTogglePin}
            />
          ))}
        </ul>
      )}
    </fieldset>
  );
}
function useAutonomyState({
  level: controlledLevel,
  defaultLevel = 1,
  onLevelChange,
  pinned: controlledPinned,
  defaultPinned = [],
  onPinnedChange,
}: Pick<
  AutonomyDialProps,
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
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-2.5 px-4 pt-4">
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
  onTogglePin,
}: {
  baseId: string;
  auto: readonly AgentAction[];
  ask: readonly AgentAction[];
  pinnedSet: ReadonlySet<string>;
  reduced: boolean;
  onTogglePin: (id: string) => void;
}) {
  return (
    <LayoutGroup id={`${baseId}-group`}>
      <div className="flex flex-col gap-3.5 px-2.5 pt-3.5 pb-3">
        <DialActionGroup
          headId={`${baseId}-auto`}
          heading="自主执行"
          emptyText="所有操作均会先向你确认"
          actions={auto}
          pinnedSet={pinnedSet}
          reduced={reduced}
          onTogglePin={onTogglePin}
        />
        <DialActionGroup
          headId={`${baseId}-ask`}
          heading="先询问你"
          emptyText="所有操作均由智能体自主执行"
          actions={ask}
          pinnedSet={pinnedSet}
          reduced={reduced}
          onTogglePin={onTogglePin}
        />
      </div>
    </LayoutGroup>
  );
}

export function AutonomyDial(allProps: AutonomyDialProps) {
  const {
    actions,
    level: _level,
    defaultLevel: _defaultLevel,
    onLevelChange: _onLevelChange,
    pinned: _pinned,
    defaultPinned: _defaultPinned,
    onPinnedChange: _onPinnedChange,
    title = "智能体权限",
    subtitle = "可在不询问的情况下执行的操作",
    className,
    ...props
  } = allProps;
  const reduced = Boolean(useReducedMotion());
  const baseId = useId();
  const { level, pinnedSet, selectLevel, togglePin } = useAutonomyState(allProps);
  const { auto, ask } = useMemo(
    () => partitionActions(actions, level, pinnedSet),
    [actions, level, pinnedSet],
  );
  const titleId = `${baseId}-title`;

  return (
    <div data-slot="autonomy-dial" className={cn(autonomyCardClass(), className)} {...props}>
      <DialHeader titleId={titleId} title={title} subtitle={subtitle} />
      <DialLevelControl
        name={`${baseId}-level`}
        level={level}
        descId={`${baseId}-desc`}
        onSelect={selectLevel}
      />
      <DialGroups
        baseId={baseId}
        auto={auto}
        ask={ask}
        pinnedSet={pinnedSet}
        reduced={reduced}
        onTogglePin={togglePin}
      />
      <output aria-live="polite" aria-atomic="true" className="sr-only">
        {autonomySummary(level, auto.length, ask.length)}
      </output>
    </div>
  );
}
