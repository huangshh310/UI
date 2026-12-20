"use client";

import { AiImageReveal } from "@matt-ui/motion";
import { Download, Heart } from "lucide-react";
import { useState } from "react";
import { REVEAL_GALLERY_ITEMS } from "./data";

const GLASS_ACTION_BTN =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/30 bg-foreground/75 px-2.5 font-sans text-[11px] font-medium text-background shadow-xs backdrop-blur-md transition-all hover:opacity-90 active:scale-[0.97] outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export default function AiImageRevealGalleryDemo() {
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(false);
  const [first, second] = REVEAL_GALLERY_ITEMS;

  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <AiImageReveal
        src={first.src}
        alt={first.alt}
        variant={first.variant}
        radius="xl"
        aspectRatio={4 / 3}
        badge={first.badge}
        showReplayButton
        prompt={first.prompt}
        actions={
          <button type="button" onClick={() => setSaved(true)} className={GLASS_ACTION_BTN}>
            <Download aria-hidden="true" className="size-3" />
            <span>{saved ? "已保存" : "下载"}</span>
          </button>
        }
      />
      <AiImageReveal
        src={second.src}
        alt={second.alt}
        variant={second.variant}
        radius="xl"
        aspectRatio={4 / 3}
        badge={second.badge}
        showReplayButton
        prompt={second.prompt}
        actions={
          <button
            type="button"
            aria-pressed={liked}
            onClick={() => setLiked((prev) => !prev)}
            className={GLASS_ACTION_BTN}
          >
            <Heart aria-hidden="true" className={`size-3 ${liked ? "fill-current" : ""}`} />
            <span>{liked ? "已收藏" : "收藏"}</span>
          </button>
        }
      />
    </div>
  );
}
