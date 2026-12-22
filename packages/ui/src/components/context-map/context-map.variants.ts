import type { ContextMapKind } from "./context-map.types.js";

export const CONTEXT_MAP_KIND_META: Record<ContextMapKind, { label: string; tile: string }> = {
  system: { label: "系统提示", tile: "border-foreground/10 bg-foreground/5 text-muted-foreground" },
  tools: {
    label: "工具",
    tile: "border-trail/25 bg-trail/[.075] text-[color:color-mix(in_srgb,var(--color-trail-strong)_80%,var(--color-foreground))]",
  },
  memory: { label: "记忆", tile: "border-context-file/25 bg-context-file/10 text-info" },
  file: {
    label: "文件",
    tile: "border-trail/25 bg-trail/[.075] text-[color:color-mix(in_srgb,var(--color-trail-strong)_88%,var(--color-foreground))]",
  },
  chat: { label: "对话", tile: "border-context-file/25 bg-context-file/[.085] text-info" },
  result: { label: "工具结果", tile: "border-conflict/30 bg-conflict/[.105] text-warning" },
  summary: { label: "摘要", tile: "border-context-summary/30 bg-context-summary/10 text-success" },
};

export const contextMapFree =
  "border-dashed border-foreground/15 bg-[repeating-linear-gradient(135deg,transparent_0_6px,color-mix(in_srgb,var(--color-foreground)_5%,transparent)_6px_7px)] text-muted-foreground";
export const CONTEXT_MAP_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:-outline-offset-2";
export const contextMapTile =
  "absolute m-0 box-border flex min-h-0 min-w-0 cursor-pointer appearance-none items-start overflow-hidden rounded-md border border-solid p-0 text-left font-sans [container-type:size] transition-[left,top,width,height,box-shadow] duration-(--ui-duration-slow) ease-out hover:ring-1 hover:ring-current/40 aria-pressed:ring-1 aria-pressed:ring-current motion-reduce:transition-none";
export const contextMapLabel =
  "hidden box-border w-full min-w-0 flex-col pl-2 pt-1.5 [@container(min-width:47px)_and_(min-height:24px)]:flex";
export const contextMapValue =
  "hidden overflow-hidden whitespace-nowrap text-[11.5px] leading-[15px] tabular-nums [@container(min-height:38px)]:block";
export const contextMapKind = "hidden [@container(min-width:110px)]:inline";
export const contextMapChildren =
  "absolute inset-x-1 top-11 bottom-1 hidden [@container(min-width:86px)_and_(min-height:78px)]:block";
