"use client";

import { AiImageReveal } from "@matt-ui/motion";
import { useState } from "react";
import { REVEAL_ARTWORKS } from "./data";

export default function AiImageRevealBasicDemo() {
  const [index, setIndex] = useState(0);
  const current = REVEAL_ARTWORKS[index] ?? REVEAL_ARTWORKS[0];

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
      <div className="inline-flex items-center gap-1 rounded-xl border border-solid border-border bg-muted/70 p-1 shadow-xs">
        {REVEAL_ARTWORKS.map((art, idx) => (
          <button
            key={art.id}
            type="button"
            aria-pressed={index === idx}
            onClick={() => setIndex(idx)}
            className={`cursor-pointer rounded-lg border border-solid px-3 py-1.5 font-sans text-xs font-medium transition-all outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset ${
              index === idx
                ? "border-border bg-card text-foreground shadow-xs"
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
