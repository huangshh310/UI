"use client";

import { Upload } from "lucide-react";
import { motion } from "motion/react";
import { resolveFileBadgeTone } from "./dropzone.model.js";
import type { DropzoneSurface } from "./dropzone.types.js";

/** 拖拽区顶部三张叠放扇形文档插画，拖拽或悬停时平滑扇形展开 */
export function FanningDocumentsIcon({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  const spring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 360, damping: 24 };

  return (
    <div
      aria-hidden="true"
      data-slot="dropzone-fan-icon"
      className="relative mb-2.5 flex h-11 w-16 items-center justify-center"
    >
      <motion.div
        animate={{ rotate: active ? -18 : -10, x: active ? -13 : -9, y: active ? 2 : 3 }}
        transition={spring}
        className="absolute flex h-9 w-7 flex-col justify-end rounded-[6px] border border-border bg-card p-1 shadow-xs dark:border-white/14"
      >
        <span className="block rounded-[2px] bg-destructive/15 px-0.5 py-px text-center font-mono text-[6.5px] font-bold leading-none text-destructive">
          PDF
        </span>
      </motion.div>

      <motion.div
        animate={{ rotate: active ? 18 : 10, x: active ? 13 : 9, y: active ? 2 : 3 }}
        transition={spring}
        className="absolute flex h-9 w-7 flex-col justify-end rounded-[6px] border border-border bg-card p-1 shadow-xs dark:border-white/14"
      >
        <span className="block rounded-[2px] bg-primary/15 px-0.5 py-px text-center font-mono text-[6.5px] font-bold leading-none text-primary">
          PNG
        </span>
      </motion.div>

      <motion.div
        animate={{ y: active ? -3 : 0, scale: active ? 1.04 : 1 }}
        transition={spring}
        className="relative z-10 flex h-10 w-8 items-center justify-center rounded-[7px] border border-border bg-card text-muted-foreground shadow-xs dark:border-white/16"
      >
        <Upload className="size-3.5" />
      </motion.div>
    </div>
  );
}

/** 文件类型彩色徽章：Clean 为紧凑折角小图标，Classic 为大号纸页扩展名徽章 */
export function FileTypeBadge({ name, surface }: { name: string; surface: DropzoneSurface }) {
  const { ext, accent } = resolveFileBadgeTone(name);

  if (surface === "classic") {
    return (
      <span
        aria-hidden="true"
        data-slot="dropzone-file-badge"
        className="relative inline-flex h-8 w-7 shrink-0 flex-col justify-end overflow-hidden rounded-[6px] border border-border bg-card pb-1 shadow-2xs dark:border-white/12"
      >
        <span
          className="absolute top-0 right-0 size-2 border-b border-l border-border/80 bg-muted/80 dark:border-white/12"
          style={{ borderBottomLeftRadius: 2 }}
        />
        <span
          className="mx-0.5 truncate rounded-[2px] px-0.5 py-px text-center font-mono text-[7.5px] font-bold leading-none tracking-tight"
          style={{
            color: accent,
            backgroundColor: `color-mix(in srgb, ${accent} 13%, transparent)`,
          }}
        >
          {ext.slice(0, 4)}
        </span>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      data-slot="dropzone-file-badge"
      className="relative inline-flex h-[20px] w-[17px] shrink-0 items-end justify-center overflow-hidden rounded-[3.5px] border border-border bg-card dark:border-white/14"
    >
      <span
        className="absolute top-0 right-0 size-[5px] border-b border-l border-border/80 bg-muted dark:border-white/14"
        style={{ borderBottomLeftRadius: 1 }}
      />
      <span className="h-[6px] w-full" style={{ backgroundColor: accent }} />
    </span>
  );
}
