"use client";

/**
 * Pagination：语义化分页导航，支持 default / minimal / pills 变体、三档尺寸、省略号与首尾页快捷跳转。
 */
import { cn } from "@matt-ui/utils";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { buildRange, DEFAULT_PAGINATION_LABELS } from "./pagination.model.js";
import type {
  PaginationLabels,
  PaginationProps,
  PaginationSize,
  PaginationVariant,
} from "./pagination.types.js";
import {
  paginationDotsVariants,
  paginationNavButtonVariants,
  paginationPageButtonVariants,
} from "./pagination.variants.js";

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
