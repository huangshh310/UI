"use client";

import { Carousel, CarouselContent, CarouselItem } from "@matt-ui/ui";
import { useState } from "react";

const PHOTOS = [
  { id: "p1", label: "青釉样本", src: "/demos/ai-image-reveal/ceramic.jpg" },
  { id: "p2", label: "海岸晨雾", src: "/demos/ai-image-reveal/coast.jpg" },
  { id: "p3", label: "晨光庭院", src: "/demos/ai-image-reveal/courtyard.jpg" },
  { id: "p4", label: "沙丘纹理", src: "/demos/ai-image-reveal/dunes.jpg" },
] as const;

export default function CarouselThumbnailsDemo() {
  const [index, setIndex] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <Carousel index={index} onIndexChange={setIndex} aria-label="缩略图联动画廊">
        <div className="overflow-hidden rounded-2xl border border-solid border-border bg-card">
          <CarouselContent>
            {PHOTOS.map((photo) => (
              <CarouselItem key={photo.id}>
                <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                  <img src={photo.src} alt={photo.label} className="block size-full object-cover" />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </div>
      </Carousel>
      <div className="grid grid-cols-4 gap-2">
        {PHOTOS.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            aria-label={`查看 ${photo.label}`}
            aria-pressed={idx === index}
            onClick={() => setIndex(idx)}
            className={`cursor-pointer overflow-hidden rounded-xl border-2 border-solid p-0 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              idx === index
                ? "border-signal shadow-xs"
                : "border-transparent opacity-70 hover:opacity-100"
            }`}
          >
            <img src={photo.src} alt="" className="block aspect-[4/3] w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
