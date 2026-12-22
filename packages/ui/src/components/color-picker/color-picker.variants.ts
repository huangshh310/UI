/**
 * ColorPicker 样式变体定义：二维色盘、通道滑轨、预设色板与色值输入静态类名。
 */

export const COLOR_PICKER_SHELL_CLASS =
  "flex w-full max-w-xs flex-col gap-3.5 rounded-2xl border border-solid border-border bg-card p-4 font-sans text-card-foreground shadow-xs data-[disabled]:opacity-55";

export const COLOR_AREA_CLASS =
  "relative h-40 w-full cursor-crosshair overflow-hidden rounded-xl bg-muted [background:var(--color-area-background)] data-[disabled]:cursor-not-allowed";

export const COLOR_AREA_THUMB_CLASS =
  "size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-solid border-white shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_2px_4px_rgba(0,0,0,0.2)] outline-none [background:var(--color-picker-color)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[out-of-gamut]:border-dashed";

export const COLOR_SLIDER_TRACK_CLASS =
  "relative h-3 w-full cursor-pointer rounded-full [background:var(--color-slider-background)] data-[disabled]:cursor-not-allowed";

export const COLOR_SLIDER_THUMB_CLASS =
  "top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-solid border-white bg-background shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_1px_3px_rgba(0,0,0,0.2)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const COLOR_SWATCH_PREVIEW_CLASS =
  "size-8 shrink-0 rounded-lg shadow-[inset_0_0_0_1px_var(--ui-border,var(--border))] [background:var(--color-picker-color)]";

export const COLOR_HEX_INPUT_CLASS =
  "h-8 min-w-0 flex-1 rounded-lg border border-solid border-border bg-background px-2.5 font-mono text-xs text-foreground outline-none transition-[border-color,box-shadow] duration-(--ui-duration-fast) focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed";

export const COLOR_CHANNEL_INPUT_CLASS =
  "h-7 w-full min-w-0 rounded-md border border-solid border-border bg-background px-1.5 text-center font-mono text-[11px] text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed";

export const COLOR_EYEDROPPER_BTN_CLASS =
  "inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-secondary p-0 font-sans text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 data-[unsupported]:hidden";

export const COLOR_PRESET_LIST_CLASS = "flex flex-wrap items-center gap-1.5 outline-none";

export const COLOR_PRESET_ITEM_CLASS =
  "size-6 cursor-pointer appearance-none rounded-md border-0 p-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] transition-transform duration-(--ui-duration-fast) outline-none [background:var(--color-picker-color)] hover:scale-105 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[selected]:ring-2 data-[selected]:ring-foreground data-[selected]:ring-offset-1 data-[selected]:ring-offset-card disabled:cursor-not-allowed";
