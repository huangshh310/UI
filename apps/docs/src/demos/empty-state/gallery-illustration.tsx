"use client";

import { Button, EmptyState } from "@matt-ui/ui";
import { ImagePlus } from "lucide-react";

const StackedPolaroids = () => (
  <div className="relative flex h-16 w-24 items-center justify-center">
    <div className="absolute -left-1 h-12 w-14 -rotate-10 rounded-xl border border-solid border-border bg-card shadow-xs dark:border-white/18 dark:bg-secondary/90" />
    <div className="absolute right-0 h-12 w-14 rotate-8 rounded-xl border border-solid border-border bg-muted/80 shadow-xs dark:border-white/18 dark:bg-secondary/75" />
    <div className="relative flex h-13 w-15 items-center justify-center rounded-xl border border-solid border-signal/40 bg-card text-info shadow-sm dark:border-signal/55">
      <ImagePlus className="size-5" />
    </div>
  </div>
);

export default function EmptyStateGalleryIllustrationDemo() {
  return (
    <EmptyState
      variant="dashed"
      className="w-full max-w-md"
      illustration={<StackedPolaroids />}
      title="画廊暂时空着"
      description="上传你的首批器物实拍或胶片扫描样张，系统会自动生成双主题预览卡。"
      action={
        <Button size="sm" variant="signal">
          上传首批样张
        </Button>
      }
      secondaryAction={
        <Button size="sm" variant="outline">
          导入示例图集
        </Button>
      }
    />
  );
}
