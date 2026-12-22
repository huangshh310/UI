// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AdventDoors：倒数日历。门的编号、惊喜内容、插图与配色由使用者提供（data，可经 adapter 转换），
 * 编号不大于 today 的门可以推开，未到日期的门抖动提示；开启状态支持受控与非受控。
 */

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
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useState } from "react";

export const DEFAULT_ADVENT_DOORS_LABELS: AdventDoorsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有可以开启的小门",
  remaining: (count) => `还有 ${count} 扇门可开`,
  locked: (daysLeft) => `还没到时间 · 再等 ${daysLeft} 天`,
  door: (day, state) =>
    state === "locked"
      ? `第 ${day} 扇门，未到日期`
      : `第 ${day} 扇门，${state === "open" ? "已打开" : "可以打开"}`,
};

/** 门面默认色板：语义色 Token 与对应前景色成对，深浅主题下编号均满足对比度要求 */
export const DEFAULT_ADVENT_DOORS_PALETTE: readonly AdventDoorColor[] = [
  { background: "var(--ui-destructive)", foreground: "var(--ui-destructive-foreground)" },
  { background: "var(--ui-success)", foreground: "var(--ui-success-foreground)" },
  { background: "var(--ui-trail)", foreground: "var(--ui-trail-foreground)" },
  { background: "var(--ui-warning)", foreground: "var(--ui-warning-foreground)" },
  { background: "var(--ui-signal)", foreground: "var(--ui-signal-foreground)" },
  { background: "var(--ui-info)", foreground: "var(--ui-info-foreground)" },
];

export const ADVENT_DOORS_KEYFRAMES = `
@keyframes matt-advent-snow { to { background-position: 20px 60px, -10px 74px; } }
@keyframes matt-advent-shake { 20%, 60% { transform: rotate(-4deg); } 40%, 80% { transform: rotate(4deg); } }
`;

export const adventRoot = [
  "group/advent @container/advent relative box-border flex w-full max-w-[22rem] min-w-0 flex-col gap-3 overflow-hidden rounded-[1.75rem] border border-border bg-card p-4 font-sans text-card-foreground shadow-sm",
  "data-[size=sm]:max-w-[18rem] data-[size=sm]:gap-2 data-[size=sm]:p-3 data-[size=lg]:max-w-[28rem] data-[size=lg]:p-5",
].join(" ");

export const adventSnow = [
  "pointer-events-none absolute inset-0 opacity-60",
  "bg-[radial-gradient(circle,color-mix(in_srgb,var(--ui-muted-foreground)_45%,transparent)_1px,transparent_1.5px),radial-gradient(circle,color-mix(in_srgb,var(--ui-muted-foreground)_25%,transparent)_1px,transparent_1.5px)] bg-[length:60px_60px,37px_37px]",
  "motion-safe:animate-[matt-advent-snow_calc(var(--ui-duration-slow)*25)_linear_infinite]",
].join(" ");

export const adventGrid =
  "relative grid gap-2 [perspective:700px] group-data-[size=sm]/advent:gap-1.5 group-data-[size=lg]/advent:gap-2.5";

export const adventGridColumns = {
  3: "grid-cols-3",
  4: "grid-cols-4",
  6: "grid-cols-6",
} as const;

export const adventCell =
  "relative flex aspect-square min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl bg-muted p-1 text-center shadow-[inset_0_3px_8px_color-mix(in_srgb,var(--ui-foreground)_18%,transparent)]";

export const adventCellLabel =
  "line-clamp-2 text-[10px] leading-tight font-semibold text-foreground group-data-[size=lg]/advent:text-xs";

export const adventDoor = [
  "absolute inset-0 grid cursor-pointer place-items-center rounded-xl border-0 p-0 font-sans text-xl font-black origin-left [backface-visibility:hidden]",
  "shadow-[inset_0_0_0_2px_color-mix(in_srgb,var(--ui-card)_25%,transparent)]",
  "transition-transform duration-(--ui-duration-slow) ease-(--ui-ease-out)",
  "data-[state=open]:[transform:rotateY(-112deg)] data-[state=locked]:cursor-not-allowed",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[size=sm]/advent:text-base group-data-[size=lg]/advent:text-2xl",
].join(" ");

export const adventDoorShake =
  "motion-safe:animate-[matt-advent-shake_var(--ui-duration-slow)_var(--ui-ease-in-out)]";

export const adventMessage =
  "relative flex min-h-6 items-center justify-center rounded-full bg-muted px-3 text-xs font-semibold text-foreground transition-opacity duration-(--ui-duration-normal) data-[visible=false]:opacity-0";
/** 尺寸：控制格子间距、门上编号与内容字号 */
export type AdventDoorsSize = "sm" | "md" | "lg";

/** 门的状态 */
export type AdventDoorState = "locked" | "closed" | "open";

/** 门面配色：背景与文字成对给出，保证编号对比度 */
export interface AdventDoorColor {
  background: string;
  foreground: string;
}

/** 一扇小门 */
export interface AdventDoorItem {
  /** 门上的编号，不大于 today 时可以开启 */
  day: number;
  /** 打开后露出的惊喜内容 */
  label: string;
  /** 门内插图 */
  icon?: ReactNode;
  /** 门面颜色；省略时依次取 palette */
  color?: AdventDoorColor;
}

/** 组件内部生成的全部文案 */
export interface AdventDoorsLabels extends DataStateLabels {
  /** 标题栏右侧的剩余计数 */
  remaining: (count: number) => string;
  /** 点击未到日期的门时的提示 */
  locked: (daysLeft: number) => string;
  /** 门按钮的无障碍名称 */
  door: (day: number, state: AdventDoorState) => string;
}

export interface AdventDoorsBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 卡片标题 */
  title?: ReactNode;
  /** 当前日期编号：编号大于它的门保持上锁；省略时全部可开启 */
  today?: number;
  /** 受控的已开启编号 */
  opened?: number[];
  /** 非受控的初始已开启编号 */
  defaultOpened?: number[];
  onOpenedChange?: (opened: number[]) => void;
  /** 开启一扇门时触发 */
  onOpen?: (door: AdventDoorItem) => void;
  /** 点击上锁的门时触发 */
  onLockedClick?: (door: AdventDoorItem, daysLeft: number) => void;
  /** 每行门数 */
  columns?: 3 | 4 | 6;
  /** 门未指定 color 时依次使用的颜色 */
  palette?: readonly AdventDoorColor[];
  size?: AdventDoorsSize;
  /** 覆盖组件内部文案 */
  labels?: Partial<AdventDoorsLabels>;
}

export type AdventDoorsProps<TSource = AdventDoorItem[]> = AdventDoorsBaseProps &
  DataSourceProps<AdventDoorItem[], TSource>;
interface AdventDoorCellProps {
  door: AdventDoorItem;
  state: AdventDoorState;
  color: AdventDoorColor;
  shaking: boolean;
  label: string;
  onActivate: (door: AdventDoorItem) => void;
  onShakeEnd: () => void;
}

const AdventDoorCell = ({
  door,
  state,
  color,
  shaking,
  label,
  onActivate,
  onShakeEnd,
}: AdventDoorCellProps) => (
  <div data-slot="advent-doors-cell" className={adventCell}>
    <div aria-hidden={state !== "open"} className="flex flex-col items-center gap-0.5">
      {door.icon && (
        <span
          aria-hidden="true"
          className="flex size-7 items-center justify-center [&_svg]:size-full"
        >
          {door.icon}
        </span>
      )}
      <span className={adventCellLabel}>{door.label}</span>
    </div>
    <button
      type="button"
      data-slot="advent-doors-door"
      data-state={state}
      aria-label={label}
      aria-expanded={state === "locked" ? undefined : state === "open"}
      onClick={() => onActivate(door)}
      onAnimationEnd={onShakeEnd}
      style={{ backgroundColor: color.background, color: color.foreground }}
      className={cn(adventDoor, shaking && adventDoorShake)}
    >
      {door.day}
    </button>
  </div>
);
const MESSAGE_MS = 1800;

function nativeSectionProps<TSource>(props: AdventDoorsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    today: _today,
    opened: _opened,
    defaultOpened: _defaultOpened,
    onOpenedChange: _onOpenedChange,
    onOpen: _onOpen,
    onLockedClick: _onLockedClick,
    columns: _columns,
    palette: _palette,
    size: _size,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

/** 开启状态：受控时以 opened 为准，非受控时内部维护 */
function useOpenedDays({
  opened,
  defaultOpened,
  onOpenedChange,
}: Pick<AdventDoorsBaseProps, "opened" | "defaultOpened" | "onOpenedChange">) {
  const [inner, setInner] = useState<number[]>(defaultOpened ?? []);
  const current = opened ?? inner;
  const open = (day: number) => {
    const next = [...current, day];
    if (opened === undefined) setInner(next);
    onOpenedChange?.(next);
  };
  return { opened: current, open };
}

/** 底部提示：每次提示后自动淡出 */
function useTransientMessage() {
  const [message, setMessage] = useState<{ text: string; nonce: number } | null>(null);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), MESSAGE_MS);
    return () => window.clearTimeout(timer);
  }, [message]);
  const say = (text: string) => setMessage((prev) => ({ text, nonce: (prev?.nonce ?? 0) + 1 }));
  return { message: message?.text ?? "", say };
}

interface DoorGridProps {
  doors: AdventDoorItem[];
  props: AdventDoorsBaseProps;
  opened: number[];
  onOpenDay: (day: number) => void;
}

const AdventDoorGrid = ({ doors, props, opened, onOpenDay }: DoorGridProps) => {
  const labels = { ...DEFAULT_ADVENT_DOORS_LABELS, ...props.labels };
  const palette = props.palette ?? DEFAULT_ADVENT_DOORS_PALETTE;
  const today = props.today ?? Number.POSITIVE_INFINITY;
  const { message, say } = useTransientMessage();
  const [shakingDay, setShakingDay] = useState<number | null>(null);

  const activate = (door: AdventDoorItem) => {
    if (door.day > today) {
      setShakingDay(door.day);
      say(labels.locked(door.day - today));
      props.onLockedClick?.(door, door.day - today);
      return;
    }
    if (opened.includes(door.day)) return;
    onOpenDay(door.day);
    say(door.label);
    props.onOpen?.(door);
  };

  return (
    <>
      <div className={cn(adventGrid, adventGridColumns[props.columns ?? 4])}>
        {doors.map((door, index) => {
          const state = door.day > today ? "locked" : opened.includes(door.day) ? "open" : "closed";
          return (
            <AdventDoorCell
              key={door.day}
              door={door}
              state={state}
              color={
                door.color ?? palette[index % palette.length] ?? DEFAULT_ADVENT_DOORS_PALETTE[0]!
              }
              shaking={shakingDay === door.day}
              label={labels.door(door.day, state)}
              onActivate={activate}
              onShakeEnd={() => setShakingDay(null)}
            />
          );
        })}
      </div>
      <p aria-live="polite" data-visible={message !== ""} className={adventMessage}>
        {message}
      </p>
    </>
  );
};

export function AdventDoors<TSource = AdventDoorItem[]>(props: AdventDoorsProps<TSource>) {
  const doors = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !doors || doors.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_ADVENT_DOORS_LABELS, ...props.labels }),
    [props.labels],
  );
  const titleId = useId();
  const today = props.today ?? Number.POSITIVE_INFINITY;
  const { opened, open } = useOpenedDays(props);
  const remaining = (doors ?? []).filter((d) => d.day <= today && !opened.includes(d.day)).length;

  return (
    <section
      aria-labelledby={titleId}
      data-slot="advent-doors"
      data-size={props.size ?? "md"}
      data-status={status}
      className={cn(adventRoot, props.className)}
      {...nativeSectionProps(props)}
    >
      <style href="matt-ui-advent-doors" precedence="matt-ui">
        {ADVENT_DOORS_KEYFRAMES}
      </style>
      <div aria-hidden="true" className={adventSnow} />
      <div className="relative flex items-baseline justify-between gap-2">
        <p id={titleId} className="m-0 truncate text-sm font-extrabold">
          {props.title ?? "倒数日历"}
        </p>
        {status === "success" && (
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {labels.remaining(remaining)}
          </span>
        )}
      </div>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="relative"
      >
        {doors && <AdventDoorGrid doors={doors} props={props} opened={opened} onOpenDay={open} />}
      </DataState>
    </section>
  );
}
