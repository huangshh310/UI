import { cn } from "@matt-ui/utils";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { MemoryPanelLabels } from "./memory-panel.types.js";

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
