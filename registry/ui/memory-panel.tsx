// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { Info, Pause, Pencil, Play, Plus, Search, Trash2, Undo2, X } from "lucide-react";
import {
  type AnimationEvent,
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const panelFocus =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";
const panelButton = `m-0 inline-flex min-h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-transparent px-2 py-0 font-sans text-[13px] leading-4 font-normal text-card-foreground hover:bg-accent active:bg-muted disabled:cursor-not-allowed disabled:text-muted-foreground motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-11 ${panelFocus}`;

export const memoryPanelStyles = {
  root: "@container/mp mx-auto box-border w-full max-w-[400px] min-w-0 rounded-xl border-0 bg-card p-0 font-sans text-[13px] leading-[19px] text-card-foreground shadow-xs ring-1 ring-border [&_*]:box-border",
  button: panelButton,
  icon: cn(panelButton, "w-7 px-0 text-muted-foreground hover:text-foreground pointer-coarse:w-11"),
  save: cn(
    panelButton,
    "bg-card-foreground px-2.5 text-card hover:bg-card-foreground/85 active:bg-card-foreground/85 disabled:bg-muted disabled:text-muted-foreground",
  ),
  input:
    "m-0 block w-full min-w-0 appearance-none border-0 bg-transparent p-0 font-sans text-base leading-5 font-normal text-foreground outline-none placeholder:text-muted-foreground pointer-fine:text-[13px]",
  chip: `inline-flex min-h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-solid border-border px-2 text-[13px] leading-4 whitespace-nowrap text-muted-foreground select-none hover:bg-muted data-checked:border-transparent data-checked:bg-muted data-checked:text-foreground pointer-coarse:min-h-11 ${panelFocus}`,
  tabs: "flex min-w-0 flex-1 gap-1 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  actions:
    "flex shrink-0 items-center justify-end gap-0.5 motion-safe:transition-opacity motion-safe:duration-(--ui-duration-fast) pointer-fine:opacity-0 pointer-fine:group-focus-within/entry:opacity-100 pointer-fine:group-hover/entry:opacity-100",
  row: "group/entry mx-1.5 rounded-lg px-2.5 py-1.5 hover:bg-foreground/[.035] focus-within:bg-foreground/[.035] data-[editing=true]:bg-foreground/[.035] motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast)",
  list: "min-w-0 overflow-y-auto overscroll-contain py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [scrollbar-width:thin]",
  meta: "flex min-w-0 flex-1 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs leading-4 text-muted-foreground [overflow-wrap:anywhere]",
  divider: "border-0 border-t border-solid border-border",
};

export const memoryPanelMotion = `
[data-mp-fold] { display:grid;grid-template-rows:1fr }
[data-mp-fold=false] { grid-template-rows:0fr;opacity:0;visibility:hidden }
[data-mp-fold] > * { min-height:0;overflow:hidden }
[data-mp-fade=right]{mask-image:linear-gradient(to left,transparent,currentColor 22px)}
[data-mp-fade=left]{mask-image:linear-gradient(to right,transparent,currentColor 22px)}
[data-mp-fade=both]{mask-image:linear-gradient(to right,transparent,currentColor 22px,currentColor calc(100% - 22px),transparent)}
@media (prefers-reduced-motion:no-preference){
 @keyframes matt-mp-count{from{opacity:0;translate:0 45%}}
 @keyframes matt-mp-appear{from{opacity:0}}
 @keyframes matt-mp-open{from{opacity:0;grid-template-rows:0fr}}
 @keyframes matt-mp-forget{from{grid-template-rows:1fr}to{opacity:0;filter:blur(3px);grid-template-rows:0fr}}
 [data-mp-fold]{transition:grid-template-rows var(--ui-duration-normal) var(--ui-ease-out), opacity var(--ui-duration-fast) ease-out,visibility var(--ui-duration-normal)}
 [data-mp-forgetting=true]{animation:matt-mp-forget var(--ui-duration-normal) var(--ui-ease-out) forwards}
 [data-mp-enter]{animation:matt-mp-open var(--ui-duration-normal) var(--ui-ease-out)}
 [data-mp-count]{animation:matt-mp-count var(--ui-duration-normal) var(--ui-ease-out)}
 [data-mp-appear]{animation:matt-mp-appear var(--ui-duration-normal) ease-out}
}`;
export interface MemoryPanelItem {
  id: string;
  text: string;
  category: string;
  source?: string;
  date?: string;
  paused?: boolean;
}

export interface MemoryPanelProps extends Omit<
  ComponentProps<"fieldset">,
  "children" | "onChange" | "onPause" | "title"
> {
  memories: readonly MemoryPanelItem[];
  onChange?: (memories: MemoryPanelItem[]) => void;
  onAdd?: (memory: MemoryPanelItem) => void;
  onEdit?: (id: string, text: string) => void;
  onPause?: (id: string, paused: boolean) => void;
  onForget?: (id: string) => void;
  onRestore?: (memory: MemoryPanelItem) => void;
  enabled?: boolean;
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  categories?: readonly string[];
  title?: string;
  maxHeight?: number;
  undoFor?: number;
  addedSource?: string;
  action?: { label: string; onClick: () => void };
}
interface CategoryProps {
  groups: Map<string, MemoryGroup>;
  selected: string | null;
  choose: (category: string | null) => void;
  total?: number;
}

function updateFade(bar: HTMLElement) {
  const left = bar.scrollLeft > 1;
  const right = bar.scrollWidth - bar.clientWidth - bar.scrollLeft > 1;
  bar.dataset.mpFade = left && right ? "both" : left ? "left" : right ? "right" : "none";
}

function useChipScroll(index: number) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const radio = bar.querySelectorAll<HTMLElement>('[role="radio"]')[index];
    if (radio && bar.scrollWidth > bar.clientWidth) {
      const bounds = bar.getBoundingClientRect();
      const rect = radio.getBoundingClientRect();
      if (rect.left < bounds.left + 20) bar.scrollLeft += rect.left - bounds.left - 20;
      else if (rect.right > bounds.right - 20) bar.scrollLeft += rect.right - bounds.right + 20;
    }
    updateFade(bar);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => updateFade(bar));
    observer.observe(bar);
    return () => observer.disconnect();
  }, [index]);
  return ref;
}

function Categories({ groups, selected, choose, total }: CategoryProps) {
  const names = Array.from(groups.keys());
  const filter = total !== undefined;
  const options = filter ? [null, ...names] : names;
  const tabs = useChipScroll(options.indexOf(selected));
  return (
    <RadioGroup<number>
      ref={tabs}
      aria-label={filter ? "记忆分类" : "新记忆分类"}
      aria-orientation="horizontal"
      className={memoryPanelStyles.tabs}
      value={options.indexOf(selected)}
      onValueChange={(value) => choose(options[value] ?? null)}
      onScroll={(event) => updateFade(event.currentTarget)}
    >
      {options.map((name, index) => (
        <Radio.Root
          key={name === null ? "all" : `group-${name}`}
          value={index}
          className={cn(memoryPanelStyles.chip, !filter && "px-1.5 text-xs")}
        >
          <span className="max-w-40 truncate" title={name ?? "全部"}>
            {name ?? "全部"}
          </span>
          {filter && (
            <span className="hidden text-xs tabular-nums @min-[360px]/mp:inline">
              {name === null ? total : groups.get(name)?.entries.length}
            </span>
          )}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

interface FilterProps extends CategoryProps {
  query: string | null;
  search: (query: string | null) => void;
}

function useSearchFocus(searching: boolean, search: FilterProps["search"]) {
  const closeFocus = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (searching) input.current?.focus();
    else if (closeFocus.current) trigger.current?.focus();
    closeFocus.current = false;
  }, [searching]);
  function close() {
    closeFocus.current = true;
    search(null);
  }
  return { close, trigger, input };
}

function MemoryFilter({ query, search, ...options }: FilterProps) {
  const { close, trigger, input } = useSearchFocus(query !== null, search);
  if (query === null)
    return (
      <div className="flex min-w-0 items-center gap-1 px-2.5 pb-2 pl-3">
        <Categories {...options} />
        <button
          ref={trigger}
          className={memoryPanelStyles.icon}
          type="button"
          aria-label="搜索记忆"
          onClick={() => search("")}
        >
          <Search size={14} aria-hidden />
        </button>
      </div>
    );
  return (
    <div className="px-3 pt-1 pb-3">
      <div className="flex min-h-7 items-center gap-2 rounded-md bg-muted pl-2 text-muted-foreground focus-within:ring-1 focus-within:ring-ring">
        <Search size={14} aria-hidden className="shrink-0" />
        <input
          ref={input}
          className={memoryPanelStyles.input}
          aria-label="搜索记忆"
          placeholder="搜索记忆"
          value={query}
          onChange={(event) => search(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) {
              event.stopPropagation();
              close();
            }
          }}
        />
        <button
          type="button"
          aria-label="关闭搜索"
          onClick={close}
          className={memoryPanelStyles.icon}
        >
          <X size={14} aria-hidden />
        </button>
      </div>
    </div>
  );
}

interface EditorProps {
  initial?: string;
  cancel: () => void;
  save: (text: string) => void;
  children: ReactNode;
}

function useDraftArea() {
  const area = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = area.current!;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  useLayoutEffect(() => {
    const el = area.current!;
    el.style.height = "auto";
    el.style.height = `${Math.max(20, el.scrollHeight)}px`;
  });
  return area;
}

function MemoryEditor({ initial, cancel, save, children }: EditorProps) {
  const [draft, setDraft] = useState(initial ?? "");
  const area = useDraftArea();
  const text = draft.trim();
  return (
    <>
      <textarea
        ref={area}
        rows={1}
        className={cn(
          memoryPanelStyles.input,
          "max-h-40 resize-none rounded-sm focus-visible:ring-1 focus-visible:ring-ring",
        )}
        aria-label={initial === undefined ? "新建记忆" : "编辑记忆"}
        placeholder="希望助手记住什么？"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape") {
            event.stopPropagation();
            cancel();
          }
          if (event.key !== "Enter" || event.shiftKey) return;
          event.preventDefault();
          if (text) save(text);
        }}
      />
      <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1">
        {children}
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className={memoryPanelStyles.button} onClick={cancel}>
            取消
          </button>
          <button
            type="button"
            className={memoryPanelStyles.save}
            disabled={!text}
            onClick={() => save(text)}
          >
            保存
          </button>
        </div>
      </div>
    </>
  );
}
interface PanelHeaderProps {
  title: string;
  count: number;
  enabled: boolean;
  toggle: (value: boolean) => void;
  disabled?: boolean;
}

function PanelHeader({ title, count, enabled, toggle, disabled }: PanelHeaderProps) {
  const note = useId();
  const control = useId();
  return (
    <>
      <div className="flex min-h-12 min-w-0 items-center gap-2 px-4 pt-1">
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
          <span className="hidden @min-[320px]/mp:inline">使用记忆</span>
          <Switch
            id={control}
            aria-label="使用记忆"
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
            新对话中，助手将不再使用或保存记忆。已有记忆不会删除。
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
  const [choice, setChoice] = useState(selected);
  const first = groups.keys().next().value ?? "其他";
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

function AddMemory({ start, creating, ...props }: AddProps) {
  return (
    <div className={memoryPanelStyles.divider}>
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
          新建记忆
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
  if (forgotten)
    return (
      <span data-mp-appear="" key={forgotten.id} title={forgotten.text}>
        已遗忘“{forgotten.text}”
      </span>
    );
  if (creating)
    return (
      <span data-mp-appear="" key="new">
        选择分类，按 Enter 保存
      </span>
    );
  if (editing)
    return (
      <span data-mp-appear="" key="edit">
        Enter 保存 · Esc 取消
      </span>
    );
  if (!enabled)
    return (
      <span data-mp-appear="" key="off">
        记忆已关闭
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
      条记忆
      {paused > 0 && (
        <span data-mp-appear="" key={`paused-${paused}`}>
          {" "}
          · {paused} 条已暂停
        </span>
      )}
    </>
  );
}

function MemoryFooter(props: FooterProps) {
  const { action, forgotten, restore } = props;
  const button = cn(memoryPanelStyles.button, "max-w-[50%] px-2.5 text-xs ring-1 ring-border");
  return (
    <div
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
          撤销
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
interface RowProps {
  item: MemoryPanelItem;
  actions: MemoryActions;
  editing: boolean;
  edit: (id: string | null) => void;
  visible: boolean;
}

function MemoryMeta({ item }: { item: MemoryPanelItem }) {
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
          已暂停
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
  const toggle = item.paused ? "恢复" : "暂停";
  const ToggleIcon = item.paused ? Play : Pause;
  return (
    <div className={memoryPanelStyles.actions}>
      <button
        type="button"
        data-mp-edit=""
        aria-label={`编辑“${item.text}”`}
        title="编辑"
        className={memoryPanelStyles.icon}
        onClick={() => edit(item.id)}
      >
        <Pencil size={13} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={`${toggle}“${item.text}”`}
        title={toggle}
        className={memoryPanelStyles.icon}
        onClick={() => actions.pause(item)}
      >
        <ToggleIcon key={toggle} data-mp-appear="" size={13} fill="currentColor" aria-hidden />
      </button>
      <button
        type="button"
        aria-label={`遗忘“${item.text}”`}
        title="遗忘"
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

function MemoryList({ groups, maxHeight, enabled, ...rows }: ListProps) {
  const results = matchingItems(groups, rows);
  const instance = useId();
  const empty = rows.selected === null ? "暂无记忆" : "此分类暂无记忆";
  return (
    <ScrollArea.Root className="group/mp-scroll relative min-w-0">
      <ScrollArea.Viewport
        style={{ maxHeight }}
        data-mp-list=""
        tabIndex={0}
        render={<section />}
        aria-label={`记忆列表 ${instance}`}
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
            {rows.needle ? `未找到包含“${rows.needle}”的记忆` : empty}
          </p>
        )}
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar className="absolute inset-y-1 right-0.5 flex w-1 touch-none opacity-0 select-none group-hover/mp-scroll:opacity-100 data-scrolling:opacity-100 motion-safe:transition-opacity motion-safe:duration-(--ui-duration-normal)">
        <ScrollArea.Thumb className="w-full rounded-full bg-input" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
interface Forgotten {
  item: MemoryPanelItem;
  position: number;
}

interface MemoryActions {
  add: (text: string, category: string) => MemoryPanelItem;
  edit: (item: MemoryPanelItem, text: string) => void;
  pause: (item: MemoryPanelItem) => void;
  forget: (item: MemoryPanelItem) => void;
  restore: () => void;
}

function useUndo(undoFor: number) {
  const [last, remember] = useState<Forgotten>();
  useEffect(() => {
    if (!last) return;
    const timer = setTimeout(() => remember(undefined), undoFor);
    return () => clearTimeout(timer);
  }, [last, undoFor]);
  return { last, remember };
}

function usePanelItems(props: MemoryPanelProps, undoFor: number, addedSource: string) {
  const [local, setLocal] = useState(props.memories);
  const items = props.onChange ? props.memories : local;
  const change = props.onChange ?? setLocal;
  const { last, remember } = useUndo(undoFor);
  const actions: MemoryActions = {
    add(text, category) {
      const date = new Date().toLocaleDateString("zh-CN", { month: "long", day: "numeric" });
      const item = { id: crypto.randomUUID(), text, category, date, source: addedSource };
      change([...items, item]);
      props.onAdd?.(item);
      return item;
    },
    edit(item, text) {
      if (item.text === text) return;
      change(items.map((entry) => (entry.id === item.id ? { ...entry, text } : entry)));
      props.onEdit?.(item.id, text);
    },
    pause(item) {
      const paused = !item.paused;
      change(items.map((entry) => (entry.id === item.id ? { ...entry, paused } : entry)));
      props.onPause?.(item.id, paused);
    },
    forget(item) {
      const position = items.findIndex((entry) => entry.id === item.id);
      if (position < 0) return;
      remember(undoFor > 0 ? { item, position } : undefined);
      change(items.filter((entry) => entry.id !== item.id));
      props.onForget?.(item.id);
    },
    restore() {
      if (!last) return;
      remember(undefined);
      const next = items.slice();
      next.splice(last.position, 0, last.item);
      change(next);
      props.onRestore?.(last.item);
    },
  };
  const forgotten =
    last && !items.some((entry) => entry.id === last.item.id) ? last.item : undefined;
  return { items, actions, forgotten };
}

interface MemoryGroup {
  category: string;
  entries: MemoryPanelItem[];
}

function groupMemories(items: readonly MemoryPanelItem[], categories?: readonly string[]) {
  const groups = new Map<string, MemoryGroup>();
  for (const category of categories ?? []) groups.set(category, { category, entries: [] });
  let paused = 0;
  for (const item of items) {
    if (item.paused) paused++;
    const group = groups.get(item.category);
    if (group) group.entries.push(item);
    else groups.set(item.category, { category: item.category, entries: [item] });
  }
  return { groups, paused };
}
type FocusRequest = { kind: "new" | "undo" } | { kind: "row"; id: string; reveal?: boolean };

function focusTarget(root: HTMLDivElement, request: FocusRequest) {
  if (request.kind !== "row") return root.querySelector<HTMLElement>(`[data-mp-${request.kind}]`);
  for (const row of root.querySelectorAll<HTMLElement>("[data-mp-item]")) {
    if (row.dataset.mpItem !== request.id || row.inert) continue;
    if (request.reveal) row.dataset.mpEnter = "";
    return row.querySelector<HTMLElement>("[data-mp-edit]");
  }
  return null;
}

function usePanelFocus(root: RefObject<HTMLDivElement | null>) {
  const pending = useRef<FocusRequest | null>(null);
  useLayoutEffect(() => {
    if (!root.current || !pending.current) return;
    const target =
      focusTarget(root.current, pending.current) ??
      root.current.querySelector<HTMLElement>("[data-mp-new]");
    pending.current = null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "nearest" });
  });
  return (request: FocusRequest) => {
    pending.current = request;
  };
}

interface PanelView {
  selected: string | null;
  query: string | null;
  editing: string | null;
  creating: boolean;
}
const initialView: PanelView = { selected: null, query: null, editing: null, creating: false };

function useFilters(root: RefObject<HTMLDivElement | null>, setView: (next: PanelView) => void) {
  function filter(next: PanelView) {
    const list = root.current?.querySelector<HTMLElement>("[data-mp-list]");
    if (list) list.scrollTop = 0;
    setView(next);
  }
  return {
    choose: (category: string | null) => filter({ ...initialView, selected: category }),
    search: (query: string | null) => filter({ ...initialView, query }),
  };
}

function usePanelView(
  actions: MemoryActions,
  forgotten: MemoryPanelItem | undefined,
  items: readonly MemoryPanelItem[],
) {
  const [view, setView] = useState(initialView);
  const root = useRef<HTMLDivElement>(null);
  const focus = usePanelFocus(root);
  const filters = useFilters(root, setView);
  const { editing, selected } = view;
  if (editing !== null && !items.some((item) => item.id === editing))
    setView({ ...view, editing: null });
  function reveal(item: MemoryPanelItem) {
    setView({ ...initialView, selected: selected === null ? null : item.category });
    focus({ kind: "row", id: item.id, reveal: true });
  }
  return {
    root,
    view,
    ...filters,
    edit(id: string | null) {
      if (id === null && editing !== null) focus({ kind: "row", id: editing });
      setView({ ...view, editing: id, creating: false });
    },
    add: {
      start: () => setView({ ...view, editing: null, creating: true }),
      cancel() {
        setView({ ...view, creating: false });
        focus({ kind: "new" });
      },
      save(text: string, category: string) {
        reveal(actions.add(text, category));
      },
    },
    commands: {
      ...actions,
      forget(item: MemoryPanelItem) {
        focus({ kind: "undo" });
        actions.forget(item);
      },
    },
    restore() {
      if (forgotten) {
        actions.restore();
        reveal(forgotten);
      }
    },
  };
}

function usePanelSwitch({ defaultEnabled = true, enabled, onEnabledChange }: MemoryPanelProps) {
  const [local, setLocal] = useState(defaultEnabled);
  const active = enabled ?? local;
  const toggle = (next: boolean) => {
    if (enabled === undefined) setLocal(next);
    onEnabledChange?.(next);
  };
  return { active, toggle };
}

function PanelBody(props: MemoryPanelProps) {
  const {
    title = "记忆",
    undoFor = 5000,
    addedSource = "手动添加",
    categories,
    maxHeight = 360,
  } = props;
  const { active, toggle } = usePanelSwitch(props);
  const { items, actions, forgotten } = usePanelItems(props, undoFor, addedSource);
  const { groups, paused } = useMemo(() => groupMemories(items, categories), [items, categories]);
  const state = usePanelView(actions, forgotten, items);
  const { root, view, choose, search, edit, add, commands, restore } = state;
  const { query, creating, editing } = view;
  const selected = view.selected !== null && groups.has(view.selected) ? view.selected : null;
  const shared = { groups, selected };
  const summary = { count: items.length, enabled: active };
  return (
    <div ref={root}>
      <PanelHeader {...summary} title={title} toggle={toggle} disabled={props.disabled} />
      <MemoryFilter {...shared} {...{ choose, query, search }} total={items.length} />
      <MemoryList
        {...shared}
        maxHeight={maxHeight}
        enabled={active}
        actions={commands}
        editing={editing}
        edit={edit}
        needle={query?.trim() ?? ""}
      />
      <AddMemory {...shared} {...add} creating={creating} />
      <MemoryFooter
        {...summary}
        paused={paused}
        editing={editing !== null}
        creating={creating}
        forgotten={forgotten}
        restore={restore}
        action={props.action}
      />
    </div>
  );
}

function panelProps({
  memories,
  onChange,
  onAdd,
  onEdit,
  onPause,
  onForget,
  onRestore,
  enabled,
  defaultEnabled,
  onEnabledChange,
  categories,
  title,
  maxHeight,
  undoFor,
  addedSource,
  action,
  ...native
}: MemoryPanelProps) {
  const panel = {
    memories,
    onChange,
    onAdd,
    onEdit,
    onPause,
    onForget,
    onRestore,
    enabled,
    defaultEnabled,
    onEnabledChange,
    categories,
    title,
    maxHeight,
    undoFor,
    addedSource,
    action,
    disabled: native.disabled,
  };
  return { native, panel };
}

export function MemoryPanel(props: MemoryPanelProps) {
  const { native, panel } = panelProps(props);
  return (
    <fieldset
      aria-label={props.title ?? "记忆"}
      {...native}
      data-slot="memory-panel"
      className={cn(memoryPanelStyles.root, props.className)}
    >
      <style>{memoryPanelMotion}</style>
      <PanelBody {...panel} />
    </fieldset>
  );
}
