"use client";

import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import { LayoutGroup, useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { autonomySummary, partitionActions, togglePinnedId } from "./autonomy-dial.model.js";
import { DialActionGroup, DialLevelControl } from "./autonomy-dial.parts.js";
import type { AgentAction, AutonomyDialProps, AutonomyLevel } from "./autonomy-dial.types.js";
import { autonomyCardClass } from "./autonomy-dial.variants.js";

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
