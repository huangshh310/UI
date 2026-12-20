/** SearchField 的样式定义。 */
import type { SearchFieldLabels } from "./search-field.types.js";

/** SearchField 默认文案，可经 labels 覆盖 */
export const DEFAULT_SEARCH_FIELD_LABELS: SearchFieldLabels = {
  clear: "清空搜索",
};

export const SEARCH_FIELD_ROOT_CLASS = "flex w-full flex-col gap-1.5 font-sans";
export const SEARCH_FIELD_LABEL_CLASS = "text-[13px] font-medium tracking-tight text-foreground";
export const SEARCH_FIELD_ICON_CLASS =
  "pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground/80";
export const SEARCH_FIELD_INPUT_CLASS =
  "pr-9 pl-8 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none";
export const SEARCH_FIELD_CLEAR_BTN_CLASS =
  "absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid";
