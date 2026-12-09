"use client";

import {
  Badge,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@matt-ui/ui";

const NOTES = [
  { tag: "窑次通知", title: "三号电窑已完成 1280°C 还原焰保温，明日 09:00 开窑。" },
  { tag: "暗房排期", title: "周六下午新增 2 个银盐手工放相工位，现已开放预约。" },
  { tag: "展览导览", title: "秋季驻留展策展人导览将于本周日 15:00 在中庭开始。" },
] as const;

export default function CarouselVerticalDemo() {
  return (
    <Carousel orientation="vertical" loop aria-label="工坊纵向播报" className="mx-auto max-w-md">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-solid border-border bg-card">
          <CarouselContent className="h-24">
            {NOTES.map((note) => (
              <CarouselItem
                key={note.tag}
                className="flex h-24 flex-col justify-center gap-1.5 px-4"
              >
                <Badge variant="signal" size="sm" className="w-fit">
                  {note.tag}
                </Badge>
                <p className="m-0 text-sm text-foreground">{note.title}</p>
              </CarouselItem>
            ))}
          </CarouselContent>
        </div>
        <div className="flex flex-col gap-1.5">
          <CarouselPrevious className="size-8" />
          <CarouselNext className="size-8" />
        </div>
      </div>
    </Carousel>
  );
}
