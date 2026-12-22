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
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { Info, Pause, Pencil, Play, Plus, Search, Trash2, Undo2, X } from "lucide-react";
import {
  createContext,
  type AnimationEvent,
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/** 默认文案：可经 labels 逐项覆盖 */
export const DEFAULT_MEMORY_PANEL_LABELS: MemoryPanelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无记忆",
  useMemory: "使用记忆",
  disabledNote: "新对话中，助手将不再使用或保存记忆。已有记忆不会删除。",
  paused: "已暂停",
  edit: "编辑",
  pause: "暂停",
  resume: "恢复",
  forget: "遗忘",
  itemAction: (action, text) => `${action}“${text}”`,
  list: "记忆列表",
  emptyCategory: "此分类暂无记忆",
  noMatch: (query) => `未找到包含“${query}”的记忆`,
  categories: "记忆分类",
  newCategory: "新记忆分类",
  all: "全部",
  defaultCategory: "其他",
  search: "搜索记忆",
  closeSearch: "关闭搜索",
  newMemory: "新建记忆",
  editMemory: "编辑记忆",
  draftPlaceholder: "希望助手记住什么？",
  cancel: "取消",
  save: "保存",
  undo: "撤销",
  forgotten: (text) => `已遗忘“${text}”`,
  creatingHint: "选择分类，按 Enter 保存",
  editingHint: "Enter 保存 · Esc 取消",
  off: "记忆已关闭",
  countUnit: "条记忆",
  pausedCount: (count) => `${count} 条已暂停`,
};

const panelFocus =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";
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
  list: "min-w-0 overflow-y-auto overscroll-contain py-2 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring [scrollbar-width:thin]",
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
/** 一条记忆：组件数据模型的列表条目 */
export interface MemoryPanelItem {
  id: string;
  /** 记忆正文 */
  text: string;
  /** 所属分类 */
  category: string;
  /** 来源说明，例如「来自对话」 */
  source?: string;
  /** 已格式化的日期文本 */
  date?: string;
  /** 暂停后下次对话不再使用 */
  paused?: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface MemoryPanelLabels extends DataStateLabels {
  /** 总开关的可见文字与无障碍名称 */
  useMemory: string;
  /** 关闭总开关后的说明 */
  disabledNote: string;
  /** 条目元信息中的暂停徽标 */
  paused: string;
  edit: string;
  pause: string;
  resume: string;
  forget: string;
  /** 条目操作按钮的无障碍名称，action 为上面四个动作文案之一 */
  itemAction: (action: string, text: string) => string;
  /** 记忆滚动列表的无障碍名称 */
  list: string;
  /** 所选分类没有记忆 */
  emptyCategory: string;
  /** 搜索无结果 */
  noMatch: (query: string) => string;
  /** 分类筛选组名称 */
  categories: string;
  /** 新建时的分类选择组名称 */
  newCategory: string;
  /** 「全部」分类 */
  all: string;
  /** 没有任何分类时新记忆的归属分类 */
  defaultCategory: string;
  search: string;
  closeSearch: string;
  /** 新建入口与新建输入框名称 */
  newMemory: string;
  /** 编辑输入框名称 */
  editMemory: string;
  /** 输入框占位文字 */
  draftPlaceholder: string;
  cancel: string;
  save: string;
  undo: string;
  /** 底部状态：遗忘后的提示 */
  forgotten: (text: string) => string;
  /** 底部状态：新建中的提示 */
  creatingHint: string;
  /** 底部状态：编辑中的提示 */
  editingHint: string;
  /** 底部状态：总开关关闭 */
  off: string;
  /** 底部计数后的单位 */
  countUnit: string;
  /** 底部暂停计数 */
  pausedCount: (count: number) => string;
}

export interface MemoryPanelBaseProps
  extends
    Omit<ComponentProps<"fieldset">, "children" | "onChange" | "onPause" | "title">,
    DataStatusProps {
  /** 非受控的初始记忆列表（未传 data 时生效） */
  defaultData?: readonly MemoryPanelItem[];
  /** 新增、编辑、暂停、遗忘或撤销后的完整列表；受控时据此写回 data */
  onDataChange?: (data: MemoryPanelItem[]) => void;
  onAdd?: (memory: MemoryPanelItem) => void;
  onEdit?: (id: string, text: string) => void;
  onPause?: (id: string, paused: boolean) => void;
  onForget?: (id: string) => void;
  onRestore?: (memory: MemoryPanelItem) => void;
  /** 受控的总开关 */
  enabled?: boolean;
  /** 非受控的总开关初始值 */
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  /** 固定展示且按此顺序排列的分类；条目中的其他分类追加在后 */
  categories?: readonly string[];
  /** 面板标题与 fieldset 无障碍名称 */
  title?: string;
  /** 列表最大高度（像素） */
  maxHeight?: number;
  /** 遗忘后可撤销的时长（毫秒），0 表示不可撤销 */
  undoFor?: number;
  /** 新增记忆的来源说明 */
  addedSource?: string;
  /** 新增记忆的日期格式化；默认按运行环境语言显示月日 */
  formatDate?: (date: Date) => string;
  /** 底部行动按钮 */
  action?: { label: string; onClick: () => void };
  /** 覆盖组件内部文案 */
  labels?: Partial<MemoryPanelLabels>;
}

/** data 为受控记忆列表（可经 adapter 转换）；与 defaultData 二选一 */
export type MemoryPanelProps<TSource = MemoryPanelItem[]> = MemoryPanelBaseProps &
  DataSourceProps<MemoryPanelItem[], TSource>;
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
  const labels = useMemoryLabels();
  const names = Array.from(groups.keys());
  const filter = total !== undefined;
  const options = filter ? [null, ...names] : names;
  const tabs = useChipScroll(options.indexOf(selected));
  return (
    <RadioGroup<number>
      ref={tabs}
      aria-label={filter ? labels.categories : labels.newCategory}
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
          <span className="max-w-40 truncate" title={name ?? labels.all}>
            {name ?? labels.all}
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

function SearchBox({
  input,
  query,
  search,
  close,
}: {
  input: React.RefObject<HTMLInputElement | null>;
  query: string;
  search: (query: string | null) => void;
  close: () => void;
}) {
  const labels = useMemoryLabels();
  return (
    <div data-slot="memory-panel-search" className="px-3 pt-1 pb-3">
      <div className="flex min-h-7 items-center gap-2 rounded-md bg-muted pl-2 text-muted-foreground focus-within:ring-1 focus-within:ring-ring">
        <Search size={14} aria-hidden className="shrink-0" />
        <input
          ref={input}
          className={memoryPanelStyles.input}
          aria-label={labels.search}
          placeholder={labels.search}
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
          aria-label={labels.closeSearch}
          onClick={close}
          className={memoryPanelStyles.icon}
        >
          <X size={14} aria-hidden />
        </button>
      </div>
    </div>
  );
}

function MemoryFilter({ query, search, ...options }: FilterProps) {
  const labels = useMemoryLabels();
  const { close, trigger, input } = useSearchFocus(query !== null, search);
  if (query !== null)
    return <SearchBox input={input} query={query} search={search} close={close} />;
  return (
    <div
      data-slot="memory-panel-filter"
      className="flex min-w-0 items-center gap-1 px-2.5 pb-2 pl-3"
    >
      <Categories {...options} />
      <button
        ref={trigger}
        className={memoryPanelStyles.icon}
        type="button"
        aria-label={labels.search}
        onClick={() => search("")}
      >
        <Search size={14} aria-hidden />
      </button>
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
  const labels = useMemoryLabels();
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
          "max-h-40 resize-none rounded-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
        aria-label={initial === undefined ? labels.newMemory : labels.editMemory}
        placeholder={labels.draftPlaceholder}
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
            {labels.cancel}
          </button>
          <button
            type="button"
            className={memoryPanelStyles.save}
            disabled={!text}
            onClick={() => save(text)}
          >
            {labels.save}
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

function AddMemory({ start, creating, ...props }: AddProps) {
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

function MemoryFooter(props: FooterProps) {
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

function MemoryList({ groups, maxHeight, enabled, ...rows }: ListProps) {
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
/** 面板内部各部件共享的已合并文案 */
const MemoryLabelsContext = createContext<MemoryPanelLabels>(DEFAULT_MEMORY_PANEL_LABELS);

const useMemoryLabels = () => useContext(MemoryLabelsContext);

const EMPTY: readonly MemoryPanelItem[] = [];

const defaultFormatDate = (date: Date) =>
  date.toLocaleDateString(undefined, { month: "long", day: "numeric" });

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

/** 记忆列表的受控 / 非受控合并：传入 data 即受控，变更只经 onDataChange 回传 */
function useItemsState<TSource>(props: MemoryPanelProps<TSource>) {
  const adapted = useAdaptedData(props);
  const [local, setLocal] = useState(props.defaultData ?? EMPTY);
  const controlled = props.data !== undefined;
  const items = controlled ? (adapted ?? EMPTY) : local;
  const change = (next: MemoryPanelItem[]) => {
    if (!controlled) setLocal(next);
    props.onDataChange?.(next);
  };
  return { items, change };
}

function usePanelItems<TSource>(
  props: MemoryPanelProps<TSource>,
  undoFor: number,
  addedSource: string,
) {
  const { items, change } = useItemsState(props);
  const { last, remember } = useUndo(undoFor);
  const formatDate = props.formatDate ?? defaultFormatDate;
  const actions: MemoryActions = {
    add(text, category) {
      const date = formatDate(new Date());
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

function usePanelSwitch<TSource>({
  defaultEnabled = true,
  enabled,
  onEnabledChange,
}: MemoryPanelProps<TSource>) {
  const [local, setLocal] = useState(defaultEnabled);
  const active = enabled ?? local;
  const toggle = (next: boolean) => {
    if (enabled === undefined) setLocal(next);
    onEnabledChange?.(next);
  };
  return { active, toggle };
}

function PanelDataRegion<TSource>({
  props,
  resolved,
  labels,
  shared,
  active,
  count,
  state,
}: {
  props: MemoryPanelProps<TSource>;
  resolved: ReturnType<typeof resolveDataStatus>;
  labels: typeof DEFAULT_MEMORY_PANEL_LABELS;
  shared: { groups: ReturnType<typeof groupMemories>["groups"]; selected: string | null };
  active: boolean;
  count: number;
  state: Omit<ReturnType<typeof usePanelView>, "root">;
}) {
  const { view, choose, search, edit, commands } = state;
  return (
    <DataState
      status={resolved}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      className={cn(memoryPanelStyles.divider, "min-h-32 px-4 py-6")}
    >
      <MemoryFilter {...shared} choose={choose} query={view.query} search={search} total={count} />
      <MemoryList
        {...shared}
        maxHeight={props.maxHeight ?? 360}
        enabled={active}
        actions={commands}
        editing={view.editing}
        edit={edit}
        needle={view.query?.trim() ?? ""}
      />
    </DataState>
  );
}

function PanelBottomControls({
  shared,
  state,
  count,
  enabled,
  paused,
  forgotten,
  action,
}: {
  shared: { groups: ReturnType<typeof groupMemories>["groups"]; selected: string | null };
  state: Omit<ReturnType<typeof usePanelView>, "root">;
  count: number;
  enabled: boolean;
  paused: number;
  forgotten: MemoryPanelItem | undefined;
  action: MemoryPanelProps["action"];
}) {
  return (
    <>
      <AddMemory {...shared} {...state.add} creating={state.view.creating} />
      <MemoryFooter
        count={count}
        enabled={enabled}
        paused={paused}
        editing={state.view.editing !== null}
        creating={state.view.creating}
        forgotten={forgotten}
        restore={state.restore}
        action={action}
      />
    </>
  );
}

function PanelBody<TSource>(props: MemoryPanelProps<TSource>) {
  const { title = "记忆", undoFor = 5000, addedSource = "手动添加", categories } = props;
  const labels = useMemo(
    () => ({ ...DEFAULT_MEMORY_PANEL_LABELS, ...props.labels }),
    [props.labels],
  );
  const { active, toggle } = usePanelSwitch(props);
  const { items, actions, forgotten } = usePanelItems(props, undoFor, addedSource);
  const { groups, paused } = useMemo(() => groupMemories(items, categories), [items, categories]);
  const { root, ...state } = usePanelView(actions, forgotten, items);
  const selected =
    state.view.selected !== null && groups.has(state.view.selected) ? state.view.selected : null;
  const shared = { groups, selected };
  const resolved = resolveDataStatus(props.status, items.length === 0);
  const interactive = resolved === "success" || resolved === "empty";
  return (
    <MemoryLabelsContext value={labels}>
      <div ref={root}>
        <PanelHeader
          count={items.length}
          enabled={active}
          title={title}
          toggle={toggle}
          disabled={props.disabled}
        />
        <PanelDataRegion
          props={props}
          resolved={resolved}
          labels={labels}
          shared={shared}
          active={active}
          count={items.length}
          state={state}
        />
        {interactive && (
          <PanelBottomControls
            shared={shared}
            state={state}
            count={items.length}
            enabled={active}
            paused={paused}
            forgotten={forgotten}
            action={props.action}
          />
        )}
      </div>
    </MemoryLabelsContext>
  );
}

function omitPanelProps<TSource>(props: MemoryPanelProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    defaultData: _defaultData,
    onDataChange: _onDataChange,
    onAdd: _onAdd,
    onEdit: _onEdit,
    onPause: _onPause,
    onForget: _onForget,
    onRestore: _onRestore,
    enabled: _enabled,
    defaultEnabled: _defaultEnabled,
    onEnabledChange: _onEnabledChange,
    categories: _categories,
    title: _title,
    maxHeight: _maxHeight,
    undoFor: _undoFor,
    addedSource: _addedSource,
    formatDate: _formatDate,
    action: _action,
    labels: _labels,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    className: _className,
    ...native
  } = props;
  return native;
}

export function MemoryPanel<TSource = MemoryPanelItem[]>(props: MemoryPanelProps<TSource>) {
  const native = omitPanelProps(props);
  return (
    <fieldset
      aria-label={props.title ?? "记忆"}
      {...native}
      data-slot="memory-panel"
      className={cn(memoryPanelStyles.root, props.className)}
    >
      <style>{memoryPanelMotion}</style>
      <PanelBody {...props} />
    </fieldset>
  );
}
