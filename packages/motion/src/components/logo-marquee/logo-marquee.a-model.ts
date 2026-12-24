import type { CSSProperties } from "react";
import type {
  LogoMarqueeStyleVariant,
  LogoMarqueeTextLabels,
  MarqueeLogo,
} from "./logo-marquee.types.js";

export interface IndexedMarqueeLogo {
  logo: MarqueeLogo;
  originalIndex: number;
}

export const DEFAULT_LOGO_MARQUEE_LABELS: LogoMarqueeTextLabels = {
  loading: "正在加载品牌标识",
  empty: "暂无品牌标识",
  error: "品牌标识加载失败",
  retry: "重试",
  regionLabel: "使用本产品的团队与品牌标识",
  rowLabel: (rowIndex) => `第 ${rowIndex + 1} 行品牌滚动条，可使用左右方向键移动`,
};

const MAX_URL_LENGTH = 2048;
const SAFE_DATA_IMAGE_PREFIXES = [
  "data:image/png;",
  "data:image/jpeg;",
  "data:image/webp;",
  "data:image/gif;",
  "data:image/avif;",
] as const;

export const sanitizeExternalHref = (href?: string): string | undefined => {
  if (!href) return undefined;
  const trimmed = href.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_URL_LENGTH) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
};

export const sanitizeImageSrc = (src?: string): string | undefined => {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_URL_LENGTH) return undefined;
  if (trimmed.startsWith("/") || trimmed.startsWith("./") || trimmed.startsWith("../")) {
    return trimmed;
  }
  const lower = trimmed.toLowerCase();
  if (SAFE_DATA_IMAGE_PREFIXES.some((prefix) => lower.startsWith(prefix))) {
    return trimmed;
  }
  return sanitizeExternalHref(trimmed);
};

export const splitLogosIntoRows = (
  logos: readonly MarqueeLogo[],
  rows: 1 | 2,
): IndexedMarqueeLogo[][] => {
  if (logos.length === 0) return [];
  const indexed: IndexedMarqueeLogo[] = logos.map((logo, originalIndex) => ({
    logo,
    originalIndex,
  }));
  if (rows === 1 || indexed.length < 2) {
    return [indexed];
  }
  const firstRow: IndexedMarqueeLogo[] = [];
  const secondRow: IndexedMarqueeLogo[] = [];
  for (const entry of indexed) {
    if (entry.originalIndex % 2 === 0) {
      firstRow.push(entry);
    } else {
      secondRow.push(entry);
    }
  }
  return [firstRow, secondRow];
};

export const extractLogoInitial = (name: string): string => {
  const first = Array.from(name.trim())[0];
  return first ? first.toUpperCase() : "?";
};

export const wrapLoopOffset = (offset: number, period: number): number => {
  if (period <= 0) return 0;
  return ((offset % period) + period) % period;
};

export const clampNumber = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const rowMaskStyle = (
  variant: LogoMarqueeStyleVariant,
  reducedMotion: boolean,
): CSSProperties | undefined => {
  if (reducedMotion) return undefined;
  const gradient =
    variant === "classic"
      ? "linear-gradient(90deg, transparent, #000 min(14%, 120px), #000 calc(100% - min(14%, 120px)), transparent)"
      : "linear-gradient(90deg, transparent 0, rgba(0, 0, 0, 0.35) calc(min(20%, 168px) * 0.4), #000 min(20%, 168px), #000 calc(100% - min(20%, 168px)), rgba(0, 0, 0, 0.35) calc(100% - min(20%, 168px) * 0.4), transparent 100%)";
  return {
    maskImage: gradient,
    WebkitMaskImage: gradient,
  };
};
