import { cn } from "@matt-ui/utils";
import type { OrgNode } from "./agent-org-chart.types.js";

function pixelBits(seed: string): boolean[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bits: boolean[] = [];
  for (let row = 0; row < 3; row += 1) {
    const left = ((h >>> (row * 3)) & 1) === 1;
    const mid = ((h >>> (row * 3 + 1)) & 1) === 1 || row === 1;
    bits.push(left, mid, left);
  }
  if (!bits.some(Boolean)) bits[4] = true;
  return bits;
}

export function OrgPixelMark({
  seed,
  color,
  size = 14,
}: {
  seed: string;
  color: string;
  size?: number;
}) {
  const bits = pixelBits(seed);
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 15 15" className="shrink-0">
      {bits.map((on, i) => (
        <rect
          key={i}
          x={(i % 3) * 5 + 0.75}
          y={Math.floor(i / 3) * 5 + 0.75}
          width="3.5"
          height="3.5"
          rx="0.7"
          fill={color}
          opacity={on ? 1 : 0.22}
        />
      ))}
    </svg>
  );
}

function safeAvatarUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  if (
    trimmed.startsWith("data:image/svg+xml") ||
    trimmed.startsWith("data:image/png") ||
    trimmed.startsWith("data:image/webp")
  ) {
    return trimmed;
  }
  return undefined;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  return name.trim().slice(0, 2).toUpperCase();
}

export function OrgAvatar({
  node,
  size = "md",
  alert = false,
  className,
}: {
  node: OrgNode;
  size?: "xs" | "sm" | "md";
  alert?: boolean;
  className?: string;
}) {
  const src = safeAvatarUrl(node.avatar);
  const dim =
    size === "xs" ? "size-4 text-[8px]" : size === "sm" ? "size-5 text-[9px]" : "size-8 text-xs";
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      {src ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className={cn(dim, "rounded-full object-cover ring-1 ring-border/70")}
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            dim,
            "inline-flex items-center justify-center rounded-full bg-muted font-semibold text-foreground ring-1 ring-border/70",
          )}
        >
          {initialsOf(node.name)}
        </span>
      )}
      {alert ? (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-warning ring-2 ring-card"
        />
      ) : null}
    </span>
  );
}

export function OrgAgentTile({
  seed,
  color,
  size = "md",
  alert = false,
}: {
  seed: string;
  color: string;
  size?: "xs" | "sm" | "md";
  alert?: boolean;
}) {
  const box =
    size === "xs"
      ? "size-4 rounded-[4px]"
      : size === "sm"
        ? "size-5 rounded-md"
        : "size-8 rounded-lg";
  const px = size === "xs" ? 10 : size === "sm" ? 12 : 16;
  return (
    <span
      className={cn(
        box,
        "relative inline-flex shrink-0 items-center justify-center ring-1 ring-border/50",
      )}
      style={{ backgroundColor: `color-mix(in srgb, ${color} 13%, var(--ui-card))` }}
    >
      <OrgPixelMark seed={seed} color={color} size={px} />
      {alert ? (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-warning ring-2 ring-card"
        />
      ) : null}
    </span>
  );
}
