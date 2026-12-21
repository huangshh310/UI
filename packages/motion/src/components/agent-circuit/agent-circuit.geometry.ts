/**
 * AgentCircuit 几何布局、格式化与安全校验纯函数。
 */

export const CARD_HEIGHT = 66;
export const CARD_GAP = 10;
export const RULER_WIDTH = 226;
export const BLOCK_GAP = 3;
export const CHIP_HEIGHT = 154;

export function formatCircuitDuration(ms: number): string {
  const safe = Math.max(0, Math.round(ms));
  if (safe < 1000) return `${safe}ms`;
  const totalSeconds = Math.round(safe / 1000);
  if (totalSeconds < 60) {
    const exact = safe / 1000;
    const text = safe % 1000 === 0 ? String(totalSeconds) : exact.toFixed(1).replace(/\.0$/, "");
    return `${text}s`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return seconds === 0 ? `${minutes}m` : `${minutes}m ${seconds}s`;
}

export function formatClockTime(secondsSinceMidnight: number): string {
  const normalized = ((Math.floor(secondsSinceMidnight) % 86400) + 86400) % 86400;
  const h = String(Math.floor(normalized / 3600)).padStart(2, "0");
  const m = String(Math.floor((normalized % 3600) / 60)).padStart(2, "0");
  const s = String(normalized % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

/** 校验头像 URL 协议白名单，拦截 javascript:/vbscript:/危险 data: */
export function isSafeAvatarSrc(src?: string): boolean {
  if (!src) return false;
  const trimmed = src.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** 计算桌面电路图的高度、端口纵坐标与卡片中点纵坐标 */
export function computeCircuitGeometry(toolCount: number): {
  totalHeight: number;
  portYs: number[];
  cardYs: number[];
} {
  const count = Math.max(1, toolCount);
  const totalHeight = Math.max(CHIP_HEIGHT, count * CARD_HEIGHT + (count - 1) * CARD_GAP);
  const cardYs = Array.from(
    { length: count },
    (_, i) => i * (CARD_HEIGHT + CARD_GAP) + CARD_HEIGHT / 2,
  );
  const span = Math.min(CHIP_HEIGHT - 36, Math.max(0, (count - 1) * 22));
  const startY = totalHeight / 2 - span / 2;
  const portYs = Array.from({ length: count }, (_, i) =>
    count === 1 ? totalHeight / 2 : startY + (span * i) / (count - 1),
  );
  return { totalHeight, portYs, cardYs };
}

/** 生成从左侧芯片端口到右侧工具卡片的正交圆角贝塞尔路径 */
export function buildOrthogonalWirePath(
  startY: number,
  endY: number,
  turnX: number,
  width = 100,
): string {
  const dy = endY - startY;
  if (Math.abs(dy) < 1) return `M 0 ${startY} L ${width} ${endY}`;
  const r = Math.min(8, Math.abs(dy) / 2, turnX - 4, width - 4 - turnX);
  const dir = dy > 0 ? 1 : -1;
  return [
    `M 0 ${startY}`,
    `L ${turnX - r} ${startY}`,
    `Q ${turnX} ${startY} ${turnX} ${startY + dir * r}`,
    `L ${turnX} ${endY - dir * r}`,
    `Q ${turnX} ${endY} ${turnX + r} ${endY}`,
    `L ${width} ${endY}`,
  ].join(" ");
}
