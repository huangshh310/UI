import { AlertTriangle, Lock, LockOpen, OctagonAlert, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { nextAutonomyLevel, resolveAutonomyLevels } from "./autonomy-dial.model.js";
import type { AutonomyDialItem, AutonomyDialLabels, AutonomyLevel } from "./autonomy-dial.types.js";
import {
  AUTONOMY_ROLL_TRANSITION,
  AUTONOMY_ROW_SPRING,
  autonomyLevelButtonClass,
  autonomyPinClass,
  autonomyRiskStyles,
} from "./autonomy-dial.variants.js";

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

export function DialLevelControl({ name, level, descId, labels, onSelect }: DialLevelControlProps) {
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

export function DialActionGroup({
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
