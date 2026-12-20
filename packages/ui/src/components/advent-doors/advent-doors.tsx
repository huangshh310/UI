"use client";

/**
 * AdventDoors：倒数日历。门的编号、惊喜内容、插图与配色由使用者提供（data，可经 adapter 转换），
 * 编号不大于 today 的门可以推开，未到日期的门抖动提示；开启状态支持受控与非受控。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { AdventDoorCell } from "./advent-doors.door.js";
import type {
  AdventDoorItem,
  AdventDoorsBaseProps,
  AdventDoorsProps,
} from "./advent-doors.types.js";
import {
  ADVENT_DOORS_KEYFRAMES,
  adventGrid,
  adventGridColumns,
  adventMessage,
  adventRoot,
  adventSnow,
  DEFAULT_ADVENT_DOORS_LABELS,
  DEFAULT_ADVENT_DOORS_PALETTE,
} from "./advent-doors.variants.js";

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
