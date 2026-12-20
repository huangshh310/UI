import type { AiImageRevealLabels } from "./ai-image-reveal.types.js";

export const DEFAULT_AI_IMAGE_REVEAL_LABELS: AiImageRevealLabels = {
  generating: "正在生成图像",
  loadError: "图像加载失败，请重试",
  retry: "重新生成",
  replay: "重播",
  replayAriaLabel: "重播显影动画",
  announceError: "图像加载失败",
  announceDone: (alt) => `图像已生成：${alt}`,
};

const SAFE_RELATIVE_RE = /^(?:\/|\.\.?\/|blob:)/i;
const SAFE_DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif|avif);base64,/i;

function isSafeHttpUrl(url: string): boolean {
  try {
    const protocol = new URL(url).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeImageSrc(src?: string | null): string | null {
  const trimmed = src?.trim();
  if (!trimmed) return null;
  if (SAFE_RELATIVE_RE.test(trimmed) || SAFE_DATA_IMAGE_RE.test(trimmed)) return trimmed;
  return isSafeHttpUrl(trimmed) ? trimmed : null;
}
