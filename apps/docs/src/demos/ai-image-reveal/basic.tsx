"use client";

/**
 * 示例：AiImageReveal 潜空间光雾凝聚与羽化渐进光学显影。
 */
import { AiImageReveal } from "@matt-ui/motion";
import { useState } from "react";

const ARTWORKS = [
  {
    id: "ceramic",
    label: "午后陶艺",
    badge: "1024×1024 · Portra 400",
    prompt: "洞石台面上的手作白陶花瓶与午后斜射窗影，暖沙胶片感",
    src: "/demos/ai-image-reveal/ceramic.jpg",
  },
  {
    id: "courtyard",
    label: "暖砂庭院",
    badge: "1024×1024 · Medium Format",
    prompt: "地中海暖石灰岩拱门与斜射午后阳光，克制建筑摄影美学",
    src: "/demos/ai-image-reveal/courtyard.jpg",
  },
  {
    id: "coast",
    label: "北欧晨雾海",
    badge: "1024×1024 · Classic Chrome",
    prompt: "清晨淡雾笼罩的北欧灰蓝峡湾与平静水面微光，胶片色调",
    src: "/demos/ai-image-reveal/coast.jpg",
  },
] as const;

export default function AiImageRevealBasicDemo() {
  const [index, setIndex] = useState(0);
  const current = ARTWORKS[index] ?? ARTWORKS[0];

  return (
    <div className="flex w-full max-w-[360px] flex-col items-center gap-4">
      <AiImageReveal
        src={current.src}
        alt={current.label}
        variant="framed"
        radius="xl"
        badge={current.badge}
        prompt={current.prompt}
        showReplayButton
        aspectRatio={1}
        duration={2.4}
        generatingLabel="正在显影中…"
      />
      <div className="inline-flex items-center gap-1 rounded-xl border border-solid border-border bg-muted/70 p-1 shadow-xs dark:border-white/10 dark:bg-white/[0.05]">
        {ARTWORKS.map((art, idx) => (
          <button
            key={art.id}
            type="button"
            aria-pressed={index === idx}
            onClick={() => setIndex(idx)}
            className={`cursor-pointer rounded-lg border border-solid px-3 py-1.5 font-sans text-xs font-medium transition-all outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset ${
              index === idx
                ? "border-border bg-card text-foreground shadow-xs dark:border-white/12 dark:bg-card"
                : "border-transparent bg-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {art.label}
          </button>
        ))}
      </div>
    </div>
  );
}
