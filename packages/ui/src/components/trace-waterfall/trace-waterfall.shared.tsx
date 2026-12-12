"use client";

/**
 * TraceWaterfall 的共享小件：三栏网格模板与像素星装饰图标，
 * 表头部件与行部件共同引用，避免相互循环依赖。
 */
import { cn } from "@matt-ui/utils";

/** 名称列、条形区、费用列三栏共用的网格模板 */
export const TRACE_GRID = "grid-cols-[minmax(9rem,34%)_minmax(0,1fr)_3.5rem]";

/** 像素风四芒星：面板标题与代理行的装饰图标，多层小方块叠出像素感 */
export const TracePixelStar = ({ className }: { className?: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 12 12"
    className={cn("size-3.5 shrink-0 motion-safe:animate-pulse", className)}
  >
    <path fill="currentColor" d="M5 0h2v3h3v2H7v2h3v2H7v3H5V9H2V7h3V5H2V3h3V0zm1 4v1h1V4H6z" />
  </svg>
);
