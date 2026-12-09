"use client";

import {
  Badge,
  Card,
  CardContent,
  CardMedia,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@matt-ui/ui";

const ITEMS = [
  { name: "青瓷茶则", tag: "陶艺", src: "/demos/ai-image-reveal/ceramic.jpg" },
  { name: "海岸灰雾", tag: "摄影", src: "/demos/ai-image-reveal/coast.jpg" },
  { name: "静谧庭院", tag: "建筑", src: "/demos/ai-image-reveal/courtyard.jpg" },
  { name: "沙丘肌理", tag: "材质", src: "/demos/ai-image-reveal/dunes.jpg" },
] as const;

export default function CarouselMultiCardDemo() {
  return (
    <Carousel loop aria-label="双列器物卡片轮播" className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">双列并排滚动吸附</span>
        <div className="flex items-center gap-1.5">
          <CarouselPrevious className="size-8" />
          <CarouselNext className="size-8" />
        </div>
      </div>
      <CarouselContent className="-ml-3 px-0.5 py-2">
        {ITEMS.map((item) => (
          <CarouselItem key={item.name} className="basis-full pl-3 sm:basis-1/2">
            <Card size="sm" variant="elevated">
              <CardMedia aspect="video">
                <img src={item.src} alt={item.name} />
              </CardMedia>
              <CardContent className="flex items-center justify-between py-3">
                <span className="text-sm font-medium text-foreground">{item.name}</span>
                <Badge variant="outline" size="sm">
                  {item.tag}
                </Badge>
              </CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
