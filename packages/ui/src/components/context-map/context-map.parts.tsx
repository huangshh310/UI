"use client";

/**
 * ContextMap 的内部子部件：标题与图例、占用条、绝对定位矩形树图与选中块详情。
 * 树图单元用 left/top/width/height 百分比绝对定位，过渡动画让 tile 在数据变化时平滑滑动；
 * 嵌套子块在父 tile 内部按相同算法递归切分。
 */
import { cn } from "@matt-ui/utils";
import { Cpu } from "lucide-react";
import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import type { ContextMapKind, ContextMapView } from "./context-map.types.js";
import { CONTEXT_MAP_FOCUS_RING, CONTEXT_MAP_KIND_META } from "./context-map.variants.js";
import { contextUsageTone, formatContextTokens } from "./context-map.utils.js";
import { useTweenedNumber } from "./use-context-map.js";

export const ContextMapShell = ({
  title,
  className,
  children,
  ...props
}: ComponentProps<"section"> & { title: string }) => {
  const landmarkId = useId();
  return (
    <section
      data-slot="context-map"
      aria-label={`${title} ${landmarkId}`}
      className={cn(
        "flex w-full flex-col gap-2.5 rounded-2xl border border-solid border-border/75 bg-card p-3 font-sans text-foreground shadow-sm dark:border-white/10",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
};

const TONE_BAR = {
  ok: "bg-foreground",
  warning: "bg-amber-500",
  critical: "bg-rose-500",
} as const;

/** 模型徽章：模型名缺失时整体不渲染 */
const ModelBadge = ({ model, icon }: { model: string; icon?: ReactNode }) => (
  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-solid border-border/75 bg-card px-2 py-0.5 font-mono text-[10px] text-foreground dark:border-white/10">
    {icon ?? <Cpu aria-hidden="true" className="size-3 text-muted-foreground" />}
    {model}
  </span>
);

const VIEW_OPTIONS = [
  { id: "before", label: "合并前" },
  { id: "after", label: "合并后" },
] as const;

/** 合并前 / 合并后切换 */
const ViewToggle = ({
  view,
  onChange,
}: {
  view: ContextMapView;
  onChange: (view: ContextMapView) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段切换是 WAI-ARIA group；fieldset 会引入错误的表单联想
    role="group"
    aria-label="压缩对照"
    className="inline-flex items-center gap-0.5 rounded-lg border border-solid border-border/75 bg-card p-0.5 dark:border-white/10"
  >
    {VIEW_OPTIONS.map((item) => (
      <button
        key={item.id}
        type="button"
        aria-pressed={view === item.id}
        onClick={() => onChange(item.id)}
        className={cn(
          "inline-flex h-6 cursor-pointer items-center rounded-md border-0 px-2 text-[10px] font-medium transition-colors",
          view === item.id
            ? "bg-foreground text-background"
            : "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
          CONTEXT_MAP_FOCUS_RING,
        )}
      >
        {item.label}
      </button>
    ))}
  </div>
);

/** 类别图例：与 tile 同色系的小色块加名称 */
const LegendChips = ({ kinds }: { kinds: ContextMapKind[] }) => (
  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
    {kinds.map((kind) => {
      const meta = CONTEXT_MAP_KIND_META[kind];
      return (
        <span
          key={kind}
          className="inline-flex items-center gap-1 text-[9px] text-muted-foreground"
        >
          <span aria-hidden="true" className={cn("size-2 rounded-[3px]", meta.chip)} />
          {meta.label}
        </span>
      );
    })}
  </div>
);

/** 上下文占用轨道 */
const UsageBar = ({ used, limit, percent }: { used: number; limit: number; percent: number }) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 占用条使用定制高度与颜色，原生 progress 无法跨浏览器保持一致外观
    role="progressbar"
    aria-label="上下文占用"
    aria-valuemin={0}
    aria-valuemax={limit}
    aria-valuenow={used}
    aria-valuetext={`${formatContextTokens(used)} / ${formatContextTokens(limit)}`}
    className="h-1 w-full overflow-hidden rounded-full bg-foreground/8 dark:bg-foreground/12"
  >
    <div
      className={cn(
        "h-full rounded-full transition-[width] duration-(--ui-duration-slow) motion-reduce:transition-none",
        TONE_BAR[contextUsageTone(percent)],
      )}
      style={{ width: `${percent}%` }}
    />
  </div>
);

const UsageStats = ({
  used,
  limit,
  percent,
  saved,
}: {
  used: number;
  limit: number;
  percent: number;
  saved?: number;
}) => (
  <div className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
    <span className="font-mono tabular-nums">
      {formatContextTokens(used)} / {formatContextTokens(limit)}
    </span>
    <span className="flex items-center gap-1.5">
      {saved !== undefined && saved > 0 && (
        <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 font-mono font-medium text-emerald-800 tabular-nums dark:bg-emerald-500/14 dark:text-emerald-200">
          已节省 {formatContextTokens(saved)}
        </span>
      )}
      <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono font-medium text-foreground tabular-nums">
        {percent}%
      </span>
    </span>
  </div>
);

export const ContextMapHeader = ({
  title,
  model,
  modelIcon,
  used,
  limit,
  onViewChange,
  view,
  saved,
  kinds,
}: {
  title: string;
  model?: string;
  modelIcon?: ReactNode;
  used: number;
  limit: number;
  view?: ContextMapView;
  saved?: number;
  kinds: ContextMapKind[];
  onViewChange?: (view: ContextMapView) => void;
}) => {
  const tweenedUsed = useTweenedNumber(used);
  const percent = limit > 0 ? Math.min(100, Math.round((tweenedUsed / limit) * 100)) : 0;
  return (
    <header className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {model && <ModelBadge model={model} icon={modelIcon} />}
          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
            {formatContextTokens(limit)} 窗口
          </span>
        </div>
        <div className="flex items-center gap-2">
          <LegendChips kinds={kinds} />
          {view && onViewChange && <ViewToggle view={view} onChange={onViewChange} />}
        </div>
      </div>
      <UsageStats used={tweenedUsed} limit={limit} percent={percent} saved={saved} />
      <UsageBar used={used} limit={limit} percent={percent} />
    </header>
  );
};
