"use client";

import { AiImageReveal } from "@matt-ui/motion";
import { useState } from "react";
import { REVEAL_ASPECT_PRESETS } from "./data";

export default function AiImageRevealGeneratingDemo() {
  const [generating, setGenerating] = useState(true);
  const [presetId, setPresetId] = useState<(typeof REVEAL_ASPECT_PRESETS)[number]["id"]>("square");
  const preset =
    REVEAL_ASPECT_PRESETS.find((item) => item.id === presetId) ?? REVEAL_ASPECT_PRESETS[0];

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-0.5 rounded-full border border-solid border-border bg-muted/60 p-0.5">
          {REVEAL_ASPECT_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={presetId === item.id}
              onClick={() => setPresetId(item.id)}
              className={`cursor-pointer rounded-full border border-solid px-2.5 py-1 font-sans text-xs font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset ${
                presetId === item.id
                  ? "border-border bg-card text-foreground shadow-xs"
                  : "border-transparent bg-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setGenerating((prev) => !prev)}
          className="inline-flex h-7 cursor-pointer items-center rounded-full border border-solid border-foreground bg-foreground px-3.5 font-sans text-xs font-medium text-background shadow-xs transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {generating ? "完成显影" : "回到光雾等待"}
        </button>
      </div>

      <div className={`w-full transition-all duration-300 ${preset.width}`}>
        <AiImageReveal
          src={generating ? undefined : "/demos/ai-image-reveal/coast.jpg"}
          generating={generating}
          variant="default"
          radius="xl"
          badge={preset.badge}
          alt="北欧晨雾峡湾"
          aspectRatio={preset.ratio}
          generatingLabel="正在生成图像…"
          prompt="清晨淡雾笼罩的北欧灰蓝峡湾与平静水面微光，中画幅胶片质感"
          showReplayButton
        />
      </div>
    </div>
  );
}
