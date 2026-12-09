"use client";

import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardMedia,
  CardTitle,
} from "@matt-ui/ui";

const GALLERY = [
  {
    title: "海岸灰雾",
    desc: "胶片扫描 · 2400×1600",
    tag: "摄影",
    src: "/demos/ai-image-reveal/coast.jpg",
  },
  {
    title: "静谧庭院",
    desc: "晨光架构 · 2400×1600",
    tag: "建筑",
    src: "/demos/ai-image-reveal/courtyard.jpg",
  },
] as const;

export default function CardCompactDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-2">
      {GALLERY.map((item) => (
        <Card key={item.title} size="sm" variant="interactive">
          <CardMedia aspect="video" data-zoom="true">
            <img src={item.src} alt={item.title} />
          </CardMedia>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>{item.title}</CardTitle>
              <Badge variant="secondary" size="sm">
                {item.tag}
              </Badge>
            </div>
            <CardDescription>{item.desc}</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-muted-foreground">
            size=&quot;sm&quot; 自动收紧插槽间距
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
