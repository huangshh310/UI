"use client";

import {
  Carousel,
  CarouselContent,
  CarouselCounter,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@matt-ui/ui";

const SLIDES = [
  {
    title: "草木灰青瓷器物",
    caption: "景德镇三号窑 · 1280°C",
    src: "/demos/ai-image-reveal/ceramic.jpg",
  },
  { title: "海岸晨雾胶片", caption: "中画幅银盐扫描", src: "/demos/ai-image-reveal/coast.jpg" },
  {
    title: "静谧庭院光影",
    caption: "建筑空间自然采光",
    src: "/demos/ai-image-reveal/courtyard.jpg",
  },
  { title: "沙丘微纹肌理", caption: "哑光矿物质感参考", src: "/demos/ai-image-reveal/dunes.jpg" },
] as const;

export default function CarouselBasicDemo() {
  return (
    <Carousel loop className="mx-auto max-w-lg">
      <div className="relative overflow-hidden rounded-2xl border border-solid border-border bg-card shadow-sm">
        <CarouselContent>
          {SLIDES.map((slide) => (
            <CarouselItem key={slide.title}>
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                <img src={slide.src} alt={slide.title} className="block size-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <span className="text-sm font-medium text-foreground">{slide.title}</span>
                <span className="text-xs text-muted-foreground">{slide.caption}</span>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="absolute top-[40%] left-3 -translate-y-1/2" />
        <CarouselNext className="absolute top-[40%] right-3 -translate-y-1/2" />
        <CarouselCounter className="absolute top-3 right-3" />
      </div>
      <div className="mt-3 flex justify-center">
        <CarouselDots />
      </div>
    </Carousel>
  );
}
