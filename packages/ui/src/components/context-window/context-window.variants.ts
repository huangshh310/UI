export const windowShell =
  "@container box-border w-full max-w-[360px] min-w-0 overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-xs ring-1 ring-border [&_*]:box-border";
export const windowPalette = [
  "text-window-system",
  "text-window-tools",
  "text-window-files",
  "text-window-chat",
  "text-window-memory",
  "text-context-tools",
  "text-context-tool",
];
export const windowButton =
  "m-0 inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-sans text-[12px] font-medium text-inherit outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-accent disabled:cursor-default pointer-coarse:min-h-11";
export const windowMotion = `
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-window-cell { 50% { opacity: .18; transform: scale(.72) } }
@keyframes matt-window-reveal { from { opacity: 0; transform: translateY(-3px) } }
}
`;
