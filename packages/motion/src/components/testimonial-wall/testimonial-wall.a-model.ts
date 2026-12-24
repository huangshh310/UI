import type { CSSProperties } from "react";
import type {
  TestimonialItem,
  TestimonialWallColumns,
  TestimonialWallStyleVariant,
  TestimonialWallTextLabels,
} from "./testimonial-wall.types.js";

export interface IndexedTestimonial {
  item: TestimonialItem;
  originalIndex: number;
}

export const DEFAULT_TESTIMONIAL_LABELS: TestimonialWallTextLabels = {
  loading: "正在加载客户评价",
  empty: "暂无客户评价",
  error: "客户评价加载失败",
  retry: "重试",
  regionLabel: "客户评价墙",
  verifiedLabel: "已认证客户",
  ratingAriaLabel: (rating) => `评分 ${rating} / 5`,
};

export const COLUMN_SPEED_FACTORS = [1, 1.14, 0.88] as const;
export const COLUMN_PHASE_OFFSETS = [0, 0.37, 0.68] as const;

export const extractAuthorInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = Array.from(parts[0] ?? "")[0] ?? "";
    const second = Array.from(parts[parts.length - 1] ?? "")[0] ?? "";
    return (first + second).toUpperCase();
  }
  const chars = Array.from(name.trim());
  if (chars.length === 0) return "?";
  return chars.slice(0, 2).join("").toUpperCase();
};

export const sanitizeAvatarUrl = (src?: string): string | undefined => {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) return undefined;
  if (trimmed.startsWith("/") || trimmed.startsWith("./")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : undefined;
  } catch {
    return undefined;
  }
};

export const resolveActiveColumnCount = (
  containerWidth: number,
  maxColumns: TestimonialWallColumns,
  itemCount: number,
): TestimonialWallColumns => {
  const byWidth =
    containerWidth > 0 && containerWidth < 480
      ? 1
      : containerWidth > 0 && containerWidth < 740
        ? 2
        : 3;
  const capped = Math.min(maxColumns, byWidth, Math.max(1, itemCount));
  return capped <= 1 ? 1 : capped === 2 ? 2 : 3;
};

export const splitIntoWallColumns = (
  items: readonly TestimonialItem[],
  colCount: TestimonialWallColumns,
): IndexedTestimonial[][] => {
  if (items.length === 0) return [];
  const buckets: IndexedTestimonial[][] = Array.from({ length: colCount }, () => []);
  items.forEach((item, originalIndex) => {
    buckets[originalIndex % colCount]?.push({ item, originalIndex });
  });
  return buckets.filter((col) => col.length > 0);
};

export const wallMaskStyle = (
  variant: TestimonialWallStyleVariant,
  reducedMotion: boolean,
): CSSProperties | undefined => {
  if (reducedMotion) return undefined;
  const fade = variant === "classic" ? "var(--tw-fade, 96px)" : "var(--tw-fade, 120px)";
  const gradient =
    variant === "classic"
      ? `linear-gradient(180deg, transparent, #000 ${fade}, #000 calc(100% - ${fade}), transparent)`
      : `linear-gradient(180deg, transparent 0, rgba(0, 0, 0, 0.35) calc(${fade} * 0.4), #000 ${fade}, #000 calc(100% - ${fade}), rgba(0, 0, 0, 0.35) calc(100% - ${fade} * 0.4), transparent 100%)`;
  return {
    maskImage: gradient,
    WebkitMaskImage: gradient,
  };
};
