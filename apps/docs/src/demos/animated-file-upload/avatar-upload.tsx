"use client";

import { AnimatedFileUpload } from "@matt-ui/motion";
import { Avatar, Button, Card, CardContent } from "@matt-ui/ui";
import { useState } from "react";

const SAMPLE_COVERS = [
  { label: "青瓷", src: "/demos/ai-image-reveal/ceramic.jpg" },
  { label: "海岸", src: "/demos/ai-image-reveal/coast.jpg" },
  { label: "庭院", src: "/demos/ai-image-reveal/courtyard.jpg" },
] as const;

export default function AnimatedFileUploadAvatarUploadDemo() {
  const [src, setSrc] = useState<string>(SAMPLE_COVERS[0].src);

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4 py-5">
        <div className="flex items-center gap-3.5">
          <Avatar name="工坊头像" src={src} fallback="釉" size="lg" />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-foreground">工坊主页标识</span>
            <span className="text-xs text-muted-foreground">
              推荐 1:1 高清 JPG/PNG，不超过 2 MB
            </span>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SAMPLE_COVERS.map((sample) => (
                <Button
                  key={sample.label}
                  size="sm"
                  variant={src === sample.src ? "signal" : "outline"}
                  onClick={() => setSrc(sample.src)}
                  className="h-6 px-2 text-xs"
                >
                  {sample.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
        <AnimatedFileUpload
          compact
          multiple={false}
          accept="image/png,image/jpeg,image/webp"
          maxSize={2 * 1024 * 1024}
          showMetaBadges={false}
        />
      </CardContent>
    </Card>
  );
}
