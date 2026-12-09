"use client";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
} from "@matt-ui/ui";
import { Heart, MapPin } from "lucide-react";
import { useState } from "react";

export default function CardBasicDemo() {
  const [liked, setLiked] = useState(false);

  return (
    <Card variant="interactive" className="w-full max-w-sm">
      <CardMedia aspect="video" data-zoom="true">
        <img src="/demos/ai-image-reveal/ceramic.jpg" alt="青釉器物秋季驻留展现场" />
      </CardMedia>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>青釉器物 · 秋季驻留展</CardTitle>
          <Badge variant="signal" dot>
            展期中
          </Badge>
        </div>
        <CardDescription>
          手工拉坯与自然草木灰釉样张，开放周末工作室导览与触感体验。
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden="true" />
          <span>景德镇 · 陶溪川三号窑空间</span>
        </span>
      </CardContent>
      <CardFooter muted>
        <Button
          size="sm"
          variant="ghost"
          aria-pressed={liked}
          onClick={() => setLiked((prev) => !prev)}
          className="gap-1.5 px-2"
        >
          <Heart
            className={`size-3.5 ${liked ? "fill-current text-info" : ""}`}
            aria-hidden="true"
          />
          <span>{liked ? "已收藏" : "收藏"}</span>
        </Button>
        <Button size="sm" variant="outline">
          预约观展
        </Button>
      </CardFooter>
    </Card>
  );
}
