import { cn } from "@matt-ui/utils";
import { Info, Plus, Undo2 } from "lucide-react";
import { useId, useState } from "react";
import { Switch } from "../switch/index.js";
import { Categories, MemoryEditor } from "./memory-panel.controls.js";
import { useMemoryLabels, type MemoryGroup } from "./memory-panel.model.js";
import type { MemoryPanelItem, MemoryPanelProps } from "./memory-panel.types.js";
import { memoryPanelStyles } from "./memory-panel.variants.js";

interface PanelHeaderProps {
  title: string;
  count: number;
  enabled: boolean;
  toggle: (value: boolean) => void;
  disabled?: boolean;
}

export function PanelHeader({ title, count, enabled, toggle, disabled }: PanelHeaderProps) {
  const labels = useMemoryLabels();
  const note = useId();
  const control = useId();
  return (
    <>
      <div
        data-slot="memory-panel-header"
        className="flex min-h-12 min-w-0 items-center gap-2 px-4 pt-1"
      >
        <h2 className="m-0 truncate text-[15px] leading-5 font-medium" title={title}>
          {title}
        </h2>
        <span
          aria-hidden
          className="inline-flex min-w-5 shrink-0 justify-center overflow-hidden rounded-sm bg-muted px-1 text-[11px] leading-[18px] text-muted-foreground tabular-nums"
        >
          <span data-mp-count="" key={count}>
            {count}
          </span>
        </span>
        <label
          htmlFor={control}
          className="ml-auto flex min-h-7 shrink-0 cursor-pointer items-center gap-2 text-muted-foreground hover:text-foreground pointer-coarse:min-h-11"
        >
          <span className="hidden @min-[320px]/mp:inline">{labels.useMemory}</span>
          <Switch
            id={control}
            aria-label={labels.useMemory}
            aria-controls={note}
            disabled={disabled}
            size="sm"
            checked={enabled}
            onCheckedChange={toggle}
            className="data-checked:bg-trail-strong data-unchecked:bg-input motion-reduce:transition-none motion-reduce:[&_*]:transition-none"
          />
        </label>
      </div>
      <div data-mp-fold={!enabled} aria-hidden={enabled} inert={enabled} id={note}>
        <div>
          <div className="mx-4 mb-2 flex items-start gap-2 rounded-lg bg-muted px-2.5 py-2 text-xs leading-4 text-muted-foreground">
            <Info size={14} aria-hidden className="mt-px shrink-0" />
            {labels.disabledNote}
          </div>
        </div>
      </div>
    </>
  );
}

interface AddProps {
  groups: Map<string, MemoryGroup>;
  selected: string | null;
  start: () => void;
  creating: boolean;
  cancel: () => void;
  save: (text: string, category: string) => void;
}

function NewMemory({
  groups,
  selected,
  cancel,
  save,
}: Pick<AddProps, "groups" | "selected" | "cancel" | "save">) {
  const labels = useMemoryLabels();
  const [choice, setChoice] = useState(selected);
  const first = groups.keys().next().value ?? labels.defaultCategory;
  const category = choice !== null && groups.has(choice) ? choice : first;
  return (
    <div data-mp-enter="" className="grid">
      <div className="min-h-0 overflow-hidden">
        <div className="px-4 pt-3 pb-1.5">
          <MemoryEditor cancel={cancel} save={(text) => save(text, category)}>
            {groups.size > 0 && (
              <div className="-ml-1 flex min-w-0 flex-1 basis-32">
                <Categories groups={groups} selected={category} choose={setChoice} />
              </div>
            )}
          </MemoryEditor>
        </div>
      </div>
    </div>
  );
}

export function AddMemory({ start, creating, ...props }: AddProps) {
  const labels = useMemoryLabels();
  return (
    <div data-slot="memory-panel-add" className={memoryPanelStyles.divider}>
      {creating ? (
        <NewMemory {...props} />
      ) : (
        <button
          type="button"
          data-mp-new=""
          className={cn(
            memoryPanelStyles.button,
            "min-h-11 w-full justify-start gap-2 rounded-none px-4 text-muted-foreground hover:bg-muted/50 hover:text-foreground focus-visible:-outline-offset-2",
          )}
          onClick={start}
        >
          <Plus size={14} aria-hidden />
          {labels.newMemory}
        </button>
      )}
    </div>
  );
}

interface FooterProps {
  count: number;
  paused: number;
  enabled: boolean;
  editing: boolean;
  creating: boolean;
  forgotten?: MemoryPanelItem;
  restore: () => void;
  action?: MemoryPanelProps["action"];
}

function MemorySummary({ count, paused, enabled, editing, creating, forgotten }: FooterProps) {
  const labels = useMemoryLabels();
  if (forgotten)
    return (
      <span data-mp-appear="" key={forgotten.id} title={forgotten.text}>
        {labels.forgotten(forgotten.text)}
      </span>
    );
  if (creating)
    return (
      <span data-mp-appear="" key="new">
        {labels.creatingHint}
      </span>
    );
  if (editing)
    return (
      <span data-mp-appear="" key="edit">
        {labels.editingHint}
      </span>
    );
  if (!enabled)
    return (
      <span data-mp-appear="" key="off">
        {labels.off}
      </span>
    );
  return (
    <>
      <span
        key={count}
        data-mp-count=""
        className="inline-block font-medium text-card-foreground tabular-nums"
      >
        {count}
      </span>{" "}
      {labels.countUnit}
      {paused > 0 && (
        <span data-mp-appear="" key={`paused-${paused}`}>
          {" "}
          · {labels.pausedCount(paused)}
        </span>
      )}
    </>
  );
}

export function MemoryFooter(props: FooterProps) {
  const labels = useMemoryLabels();
  const { action, forgotten, restore } = props;
  const button = cn(memoryPanelStyles.button, "max-w-[50%] px-2.5 text-xs ring-1 ring-border");
  return (
    <div
      data-slot="memory-panel-footer"
      className={cn(
        memoryPanelStyles.divider,
        "flex min-h-11 items-center gap-2 py-1 pr-2 pl-4 text-xs text-muted-foreground",
      )}
    >
      <output className="min-w-0 flex-1 truncate" aria-live="polite" aria-atomic="true">
        <MemorySummary {...props} />
      </output>
      {forgotten ? (
        <button type="button" data-mp-undo="" className={button} onClick={restore}>
          <Undo2 size={13} aria-hidden />
          {labels.undo}
        </button>
      ) : (
        action && (
          <button type="button" className={button} onClick={action.onClick}>
            <span className="truncate">{action.label}</span>
          </button>
        )
      )}
    </div>
  );
}
