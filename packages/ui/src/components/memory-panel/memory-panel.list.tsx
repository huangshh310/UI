import { ScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "@matt-ui/utils";
import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { useId, useLayoutEffect, useRef, useState, type AnimationEvent } from "react";
import { MemoryEditor } from "./memory-panel.controls.js";
import { useMemoryLabels, type MemoryActions, type MemoryGroup } from "./memory-panel.model.js";
import type { MemoryPanelItem } from "./memory-panel.types.js";
import { memoryPanelStyles } from "./memory-panel.variants.js";

interface RowProps {
  item: MemoryPanelItem;
  actions: MemoryActions;
  editing: boolean;
  edit: (id: string | null) => void;
  visible: boolean;
}

function MemoryMeta({ item }: { item: MemoryPanelItem }) {
  const labels = useMemoryLabels();
  return (
    <div className={memoryPanelStyles.meta}>
      {(item.source || item.date) && (
        <span>{[item.source, item.date].filter(Boolean).join(" · ")}</span>
      )}
      {item.paused && (
        <span
          data-mp-appear=""
          className="rounded-sm bg-warning/10 px-1.5 py-px text-[11px] text-warning"
        >
          {labels.paused}
        </span>
      )}
    </div>
  );
}

function RowButtons({
  item,
  actions,
  edit,
  forget,
}: Pick<RowProps, "item" | "actions" | "edit"> & { forget: () => void }) {
  const labels = useMemoryLabels();
  const toggle = item.paused ? labels.resume : labels.pause;
  const ToggleIcon = item.paused ? Play : Pause;
  return (
    <div className={memoryPanelStyles.actions}>
      <button
        type="button"
        data-mp-edit=""
        aria-label={labels.itemAction(labels.edit, item.text)}
        title={labels.edit}
        className={memoryPanelStyles.icon}
        onClick={() => edit(item.id)}
      >
        <Pencil size={13} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={labels.itemAction(toggle, item.text)}
        title={toggle}
        className={memoryPanelStyles.icon}
        onClick={() => actions.pause(item)}
      >
        <ToggleIcon key={toggle} data-mp-appear="" size={13} fill="currentColor" aria-hidden />
      </button>
      <button
        type="button"
        aria-label={labels.itemAction(labels.forget, item.text)}
        title={labels.forget}
        className={cn(memoryPanelStyles.icon, "hover:bg-destructive/10 hover:text-destructive")}
        onClick={forget}
      >
        <Trash2 size={13} aria-hidden />
      </button>
    </div>
  );
}

function useForgetAnimation(item: MemoryPanelItem, actions: MemoryActions) {
  const row = useRef<HTMLLIElement>(null);
  const [leaving, setLeaving] = useState(false);
  useLayoutEffect(() => {
    if (!leaving) return;
    const element = row.current!;
    const animation = element
      .getAnimations?.()
      .find((a) => "animationName" in a && a.animationName === "matt-mp-forget");
    let disposed = false;
    const done = () => {
      if (disposed) return;
      setLeaving(false);
      actions.forget(item);
    };
    void (animation?.finished ?? Promise.resolve()).then(done, done);
    return () => {
      disposed = true;
    };
  }, [leaving, item, actions]);
  return { row, leaving, setLeaving };
}

function revealRow(event: AnimationEvent<HTMLLIElement>) {
  if (event.animationName !== "matt-mp-open") return;
  const row = event.currentTarget;
  delete row.dataset.mpEnter;
  if (row.contains(document.activeElement)) row.scrollIntoView({ block: "nearest" });
}

function MemoryRow({ item, actions, editing, edit, visible }: RowProps) {
  const { row, leaving, setLeaving } = useForgetAnimation(item, actions);
  const hidden = !visible || leaving;
  function finish(text?: string) {
    if (text) actions.edit(item, text);
    edit(null);
  }
  return (
    <li
      ref={row}
      data-mp-item={item.id}
      data-mp-forgetting={leaving}
      onAnimationEnd={revealRow}
      data-mp-fold={visible}
      inert={hidden}
      aria-hidden={hidden}
    >
      <div>
        <div data-editing={editing} className={memoryPanelStyles.row}>
          {editing ? (
            <MemoryEditor initial={item.text} cancel={() => finish()} save={finish}>
              <MemoryMeta item={item} />
            </MemoryEditor>
          ) : (
            <>
              <p
                className={cn(
                  "m-0 whitespace-pre-wrap [overflow-wrap:anywhere]",
                  item.paused && "text-muted-foreground",
                )}
              >
                {item.text}
              </p>
              <div className="flex min-w-0 flex-wrap items-center gap-x-2">
                <MemoryMeta item={item} />
                <RowButtons
                  item={item}
                  actions={actions}
                  edit={edit}
                  forget={() => setLeaving(true)}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

interface RowsProps {
  actions: MemoryActions;
  editing: string | null;
  edit: (id: string | null) => void;
  selected: string | null;
  needle: string;
}

function MemorySection({
  group,
  rows,
  results,
}: {
  group: MemoryGroup;
  rows: RowsProps;
  results: Set<string>;
}) {
  const heading = useId();
  const shown = group.entries.some((item) => results.has(item.id));
  return (
    <section
      aria-label={`${group.category} ${heading}`}
      aria-hidden={!shown}
      inert={!shown}
      data-mp-fold={shown}
    >
      <div>
        <h3
          className="m-0 truncate px-4 pt-1.5 pb-1 text-[11px] leading-4 font-medium text-muted-foreground"
          title={group.category}
        >
          {group.category}
        </h3>
        <ul className="m-0 list-none p-0">
          {group.entries.map((item) => (
            <MemoryRow
              key={item.id}
              item={item}
              actions={rows.actions}
              edit={rows.edit}
              editing={rows.editing === item.id}
              visible={results.has(item.id)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

interface ListProps extends RowsProps {
  groups: Map<string, MemoryGroup>;
  maxHeight: number;
  enabled: boolean;
}

function matchingItems(groups: Map<string, MemoryGroup>, rows: RowsProps) {
  const results = new Set<string>();
  const query = rows.needle.toLowerCase();
  for (const group of groups.values()) {
    if (rows.selected !== null && group.category !== rows.selected) continue;
    for (const item of group.entries) {
      if (!query || item.text.toLowerCase().includes(query)) results.add(item.id);
    }
  }
  return results;
}

export function MemoryList({ groups, maxHeight, enabled, ...rows }: ListProps) {
  const labels = useMemoryLabels();
  const results = matchingItems(groups, rows);
  const instance = useId();
  const empty = rows.selected === null ? labels.empty : labels.emptyCategory;
  return (
    <ScrollArea.Root data-slot="memory-panel-list" className="group/mp-scroll relative min-w-0">
      <ScrollArea.Viewport
        style={{ maxHeight }}
        data-mp-list=""
        tabIndex={0}
        render={<section />}
        aria-label={`${labels.list} ${instance}`}
        className={cn(
          memoryPanelStyles.list,
          memoryPanelStyles.divider,
          !enabled && "bg-muted/40 text-muted-foreground",
        )}
      >
        {Array.from(groups.values(), (group) => (
          <MemorySection key={group.category} rows={rows} group={group} results={results} />
        ))}
        {results.size === 0 && (
          <p className="m-0 px-4 py-5 text-center text-muted-foreground [overflow-wrap:anywhere]">
            {rows.needle ? labels.noMatch(rows.needle) : empty}
          </p>
        )}
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar className="absolute inset-y-1 right-0.5 flex w-1 touch-none opacity-0 select-none group-hover/mp-scroll:opacity-100 data-scrolling:opacity-100 motion-safe:transition-opacity motion-safe:duration-(--ui-duration-normal)">
        <ScrollArea.Thumb className="w-full rounded-full bg-input" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
