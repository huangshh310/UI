/**
 * NEW 标记：标示最近收录的组件，以无边框柔和色底呈现。
 */
export const NewBadge = () => (
  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--site-surface) px-2 py-0.5 font-mono text-[10px] leading-none font-medium tracking-wide text-foreground shadow-2xs">
    <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
    NEW
  </span>
);
