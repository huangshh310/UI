import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  FileText,
  Folder,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Settings,
  Trash2,
} from "lucide-react";
import { IntentLink } from "@/site/intent-link";
import { PRIMITIVE_LINKS } from "./spec-data";

const SAMPLE_ICONS = [
  { label: "Search", Icon: Search },
  { label: "Add", Icon: Plus },
  { label: "Copy", Icon: Copy },
  { label: "Send", Icon: Send },
  { label: "Folder", Icon: Folder },
  { label: "File", Icon: FileText },
  { label: "Settings", Icon: Settings },
  { label: "Delete", Icon: Trash2 },
  { label: "More", Icon: MoreHorizontal },
  { label: "Done", Icon: Check },
  { label: "Warning", Icon: AlertTriangle },
  { label: "Chevron", Icon: ChevronRight },
] as const;

export const TypographyPreview = () => (
  <div className="grid gap-3 sm:grid-cols-2">
    <div className="rounded-xl bg-(--site-surface) p-5 shadow-xs">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--site-stage) text-base font-semibold text-foreground"
        >
          Ag
        </span>
        <div>
          <p className="m-0 text-[13px] font-medium text-foreground">无衬线字体 · Sans</p>
          <p className="m-0 font-mono text-[11px] text-muted-foreground">--ui-font-sans</p>
        </div>
      </div>
      <p className="m-0 mt-4 text-xl font-semibold tracking-tight text-foreground">
        清晰克制的桌面与 Web 排印
      </p>
      <p className="m-0 mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
        常规 13–14px 桌面密度、标题适度收紧字距，正文与辅助信息保持高对比易读。
      </p>
    </div>
    <div className="rounded-xl bg-(--site-surface) p-5 shadow-xs">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-(--site-stage) font-mono text-sm font-medium text-foreground"
        >
          0x
        </span>
        <div>
          <p className="m-0 text-[13px] font-medium text-foreground">等宽字体 · Mono</p>
          <p className="m-0 font-mono text-[11px] text-muted-foreground">--ui-font-mono</p>
        </div>
      </div>
      <p className="m-0 mt-4 font-mono text-xl font-medium text-foreground tabular-nums">
        ¥1,220,480 · 99.4%
      </p>
      <p className="m-0 mt-1.5 font-mono text-xs leading-relaxed text-muted-foreground">
        0123456789 · tabular-nums · 快捷键、金额、代码与时间轴对齐
      </p>
    </div>
  </div>
);

export const IconographyPreview = () => (
  <div className="flex flex-col gap-3">
    <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-(--site-surface) p-3 shadow-xs sm:grid-cols-6">
      {SAMPLE_ICONS.map(({ label, Icon }) => (
        <div
          key={label}
          className="flex flex-col items-center gap-1.5 rounded-lg bg-(--site-stage) px-2 py-3 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:text-foreground"
        >
          <Icon className="size-4" strokeWidth={1.6} aria-hidden="true" />
          <span className="font-mono text-[10px]">{label}</span>
        </div>
      ))}
    </div>
    <div className="grid gap-2 rounded-xl bg-(--site-surface) p-4 shadow-xs sm:grid-cols-3">
      <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
        <Search
          className="size-4 shrink-0 text-muted-foreground"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <span>静默态：--ui-muted-foreground</span>
      </div>
      <div className="flex items-center gap-2.5 text-xs text-foreground">
        <Check className="size-4 shrink-0 text-foreground" strokeWidth={1.8} aria-hidden="true" />
        <span>悬停与激活：--ui-foreground</span>
      </div>
      <div className="flex items-center gap-2.5 text-xs text-warning">
        <AlertTriangle
          className="size-4 shrink-0 text-warning"
          strokeWidth={1.7}
          aria-hidden="true"
        />
        <span>语义态：仅用于徽章与提示内</span>
      </div>
    </div>
  </div>
);

export const FocusPreview = () => (
  <div className="grid gap-3 rounded-xl bg-(--site-surface) p-5 shadow-xs sm:grid-cols-3">
    <div className="flex flex-col gap-2">
      <button
        type="button"
        className="h-8 w-fit cursor-pointer rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground outline-2 outline-offset-2 outline-ring"
      >
        外部焦点环（+2px）
      </button>
      <p className="m-0 text-xs text-muted-foreground">
        按钮、链接、开关与卡片默认使用 2px 外偏移。
      </p>
    </div>
    <div className="flex flex-col gap-2">
      <div className="flex h-8 items-center rounded-lg bg-(--site-stage) px-3 text-xs font-medium text-foreground outline-2 -outline-offset-2 outline-ring">
        内部焦点环（-2px）
      </div>
      <p className="m-0 text-xs text-muted-foreground">滚动列表行、菜单条目与单元格避免裁切。</p>
    </div>
    <div className="flex flex-col gap-2">
      <div className="flex h-8 items-center rounded-lg border border-border-strong bg-card px-3 text-xs text-foreground shadow-xs">
        输入框聚焦强化边线
      </div>
      <p className="m-0 text-xs text-muted-foreground">
        输入区域以 --ui-border-strong 强化轮廓，减少视觉噪点。
      </p>
    </div>
  </div>
);

export const PrimitivesGrid = () => (
  <section id="primitives" className="scroll-mt-24 flex flex-col gap-3">
    <div>
      <h2 className="m-0 text-xl font-semibold tracking-tight text-foreground">核心基础原语</h2>
      <p className="m-0 mt-1 text-sm text-muted-foreground">
        下列基础控件直接消费上述 Token，并在高度、圆角与焦点环上保持同行对齐。
      </p>
    </div>
    <div className="grid gap-1.5 rounded-xl bg-(--site-surface) p-1.5 shadow-xs sm:grid-cols-2">
      {PRIMITIVE_LINKS.map((item) => (
        <IntentLink
          key={item.href}
          href={item.href}
          className="group flex items-center justify-between gap-3 rounded-[9px] px-3 py-2.5 no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-(--site-stage) focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-medium text-foreground">{item.name}</p>
            <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{item.note}</p>
          </div>
          <ArrowUpRight
            className="size-3.5 shrink-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) group-hover:text-foreground"
            aria-hidden="true"
          />
        </IntentLink>
      ))}
    </div>
  </section>
);
