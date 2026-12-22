// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Pagination：语义化分页导航，支持 default / minimal / pills 变体、三档尺寸、省略号与首尾页快捷跳转。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const paginationNavButtonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 border border-solid font-sans font-medium whitespace-nowrap text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default: "rounded-lg border-transparent bg-transparent",
        minimal:
          "rounded-lg border-border/80 bg-background text-foreground shadow-xs hover:border-foreground/20 dark:border-white/12 dark:bg-card",
        pills: "rounded-full border-transparent bg-transparent",
      },
      size: {
        sm: "h-7 px-2 text-xs",
        md: "h-8 px-2.5 text-xs",
        lg: "h-9.5 px-3 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export const paginationPageButtonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center border border-solid font-mono tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        default: "rounded-lg",
        minimal: "rounded-lg",
        pills: "rounded-full",
      },
      size: {
        sm: "size-7 text-xs",
        md: "size-8 text-xs",
        lg: "size-9.5 text-sm",
      },
      active: {
        true: "",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        active: true,
        class:
          "border-border/85 bg-background font-semibold text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:border-white/15 dark:bg-card",
      },
      {
        variant: "pills",
        active: true,
        class: "border-transparent bg-primary font-semibold text-primary-foreground shadow-xs",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
      active: false,
    },
  },
);

export const paginationDotsVariants = cva(
  "inline-flex shrink-0 items-center justify-center text-muted-foreground",
  {
    variants: {
      size: {
        sm: "size-7",
        md: "size-8",
        lg: "size-9.5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);
export type PaginationVariant = "default" | "minimal" | "pills";

export type PaginationSize = "sm" | "md" | "lg";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PaginationLabels {
  /** 导航区域默认无障碍名称（未传 aria-label 时使用） */
  navigation: string;
  /** 上一页按钮文字 */
  previous: string;
  /** 下一页按钮文字 */
  next: string;
  /** 跳至首页按钮的无障碍名称 */
  first: string;
  /** 跳至末页按钮的无障碍名称 */
  last: string;
  /** 页码按钮的无障碍名称 */
  page: (page: number) => string;
}

export interface PaginationProps extends Omit<ComponentProps<"nav">, "children"> {
  /** 受控的当前页码（从 1 开始） */
  page?: number;
  /** 非受控的初始页码，默认 1 */
  defaultPage?: number;
  /** 总页数 */
  totalPages: number;
  /** 切换页码时触发 */
  onPageChange?: (page: number) => void;
  /** 外观变体：默认发丝页码 / 极简页码读数 / 胶囊实底 */
  variant?: PaginationVariant;
  /** 按钮尺寸规格 */
  size?: PaginationSize;
  /** 是否显示跳至首页 / 末页按钮 */
  showEdges?: boolean;
  /** 当前页两侧各展示几个页码 */
  siblingCount?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<PaginationLabels>;
}
export const DEFAULT_PAGINATION_LABELS: PaginationLabels = {
  navigation: "分页导航",
  previous: "上一页",
  next: "下一页",
  first: "第一页",
  last: "最后一页",
  page: (page) => `第 ${page} 页`,
};

const buildRange = (page: number, total: number, siblings: number): (number | "dots")[] => {
  if (total <= siblings * 2 + 5) return Array.from({ length: total }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, total - 1);
  const list: (number | "dots")[] = [1];
  if (left > 2) list.push("dots");
  for (let i = left; i <= right; i += 1) list.push(i);
  if (right < total - 1) list.push("dots");
  list.push(total);
  return list;
};
const PageToken = ({
  token,
  current,
  variant,
  size,
  label,
  onPick,
}: {
  token: number | "dots";
  current: number;
  variant: PaginationVariant;
  size: PaginationSize;
  label: (page: number) => string;
  onPick: (page: number) => void;
}) => {
  if (token === "dots") {
    return (
      <span aria-hidden="true" className={paginationDotsVariants({ size })}>
        <MoreHorizontal className="size-3.5" />
      </span>
    );
  }
  const active = token === current;
  return (
    <button
      type="button"
      aria-label={label(token)}
      aria-current={active ? "page" : undefined}
      onClick={() => onPick(token)}
      className={paginationPageButtonVariants({ variant, size, active })}
    >
      {token}
    </button>
  );
};

const NavControl = ({
  ariaLabel,
  disabled,
  className,
  onClick,
  children,
}: {
  ariaLabel?: string;
  disabled: boolean;
  className: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={onClick}
    className={className}
  >
    {children}
  </button>
);

const PageNumbers = ({
  variant,
  size,
  current,
  safeTotal,
  siblingCount,
  labels,
  onPageChange,
}: {
  variant: PaginationVariant;
  size: PaginationSize;
  current: number;
  safeTotal: number;
  siblingCount: number;
  labels: PaginationLabels;
  onPageChange: (page: number) => void;
}) => {
  if (variant === "minimal") {
    return (
      <span
        aria-live="polite"
        className="px-2.5 font-mono text-xs text-muted-foreground tabular-nums"
      >
        <span className="font-semibold text-foreground">{current}</span> / {safeTotal}
      </span>
    );
  }
  return (
    <>
      {buildRange(current, safeTotal, siblingCount).map((token, idx) => (
        <PageToken
          key={token === "dots" ? `dots-${idx}` : token}
          token={token}
          current={current}
          variant={variant}
          size={size}
          label={labels.page}
          onPick={onPageChange}
        />
      ))}
    </>
  );
};

const PaginationPrevGroup = ({
  showEdges,
  disabled,
  navBtn,
  labels,
  onFirst,
  onPrev,
}: {
  showEdges?: boolean;
  disabled: boolean;
  navBtn: string;
  labels: PaginationLabels;
  onFirst: () => void;
  onPrev: () => void;
}) => (
  <>
    {showEdges && (
      <NavControl
        ariaLabel={labels.first}
        disabled={disabled}
        className={cn(navBtn, "px-2")}
        onClick={onFirst}
      >
        <ChevronsLeft aria-hidden="true" className="size-3.5" />
      </NavControl>
    )}
    <NavControl disabled={disabled} className={navBtn} onClick={onPrev}>
      <ChevronLeft aria-hidden="true" className="size-3.5" />
      <span>{labels.previous}</span>
    </NavControl>
  </>
);

const PaginationNextGroup = ({
  showEdges,
  disabled,
  navBtn,
  labels,
  onNext,
  onLast,
}: {
  showEdges?: boolean;
  disabled: boolean;
  navBtn: string;
  labels: PaginationLabels;
  onNext: () => void;
  onLast: () => void;
}) => (
  <>
    <NavControl disabled={disabled} className={navBtn} onClick={onNext}>
      <span>{labels.next}</span>
      <ChevronRight aria-hidden="true" className="size-3.5" />
    </NavControl>
    {showEdges && (
      <NavControl
        ariaLabel={labels.last}
        disabled={disabled}
        className={cn(navBtn, "px-2")}
        onClick={onLast}
      >
        <ChevronsRight aria-hidden="true" className="size-3.5" />
      </NavControl>
    )}
  </>
);

function usePage({ page, defaultPage, onPageChange }: PaginationProps) {
  const [innerPage, setInnerPage] = useState(defaultPage ?? 1);
  const select = (next: number) => {
    if (page === undefined) setInnerPage(next);
    onPageChange?.(next);
  };
  return { activePage: page ?? innerPage, select };
}

function extractPaginationOptions(props: PaginationProps) {
  const {
    page: _page,
    defaultPage: _defaultPage,
    totalPages,
    onPageChange: _onPageChange,
    variant = "default",
    size = "md",
    showEdges,
    siblingCount = 1,
    labels: _labels,
    className,
    ...rest
  } = props;
  return { totalPages, variant, size, showEdges, siblingCount, className, rest };
}

export const Pagination = (props: PaginationProps) => {
  const { totalPages, variant, size, showEdges, siblingCount, className, rest } =
    extractPaginationOptions(props);
  const labels = useMemo(() => ({ ...DEFAULT_PAGINATION_LABELS, ...props.labels }), [props.labels]);
  const { activePage, select } = usePage(props);
  const safeTotal = Math.max(1, totalPages);
  const current = Math.min(Math.max(1, activePage), safeTotal);
  const navBtn = paginationNavButtonVariants({ variant, size });

  return (
    <nav
      aria-label={labels.navigation}
      data-slot="pagination"
      data-variant={variant}
      data-size={size}
      className={cn(
        "inline-flex max-w-full flex-wrap items-center justify-center gap-1",
        className,
      )}
      {...rest}
    >
      <PaginationPrevGroup
        showEdges={showEdges}
        disabled={current <= 1}
        navBtn={navBtn}
        labels={labels}
        onFirst={() => select(1)}
        onPrev={() => select(current - 1)}
      />
      <PageNumbers
        variant={variant}
        size={size}
        current={current}
        safeTotal={safeTotal}
        siblingCount={siblingCount}
        labels={labels}
        onPageChange={select}
      />
      <PaginationNextGroup
        showEdges={showEdges}
        disabled={current >= safeTotal}
        navBtn={navBtn}
        labels={labels}
        onNext={() => select(current + 1)}
        onLast={() => select(safeTotal)}
      />
    </nav>
  );
};
