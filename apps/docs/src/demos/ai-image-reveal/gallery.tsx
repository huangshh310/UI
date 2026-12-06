"use client";

/**
 * 示例：AiImageReveal 美术馆画廊双卡与通透磨砂操作胶囊。
 */
import { AiImageReveal } from "@matt-ui/motion";
import { Download, Heart } from "lucide-react";
import { useState } from "react";

const GLASS_ACTION_BTN =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-white/18 bg-neutral-950/52 px-2.5 font-sans text-[11px] font-medium text-white shadow-[0_2px_10px_-2px_rgba(0,0,0,0.28)] backdrop-blur-md transition-all hover:bg-neutral-950/75 active:scale-[0.97] outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export default function AiImageRevealGalleryDemo() {
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(false);

  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <AiImageReveal
        src="/demos/ai-image-reveal/dunes.jpg"
        alt="日落暖砂沙丘"
        variant="framed"
        radius="xl"
        aspectRatio={4 / 3}
        badge="4:3 · Framed"
        showReplayButton
        prompt="日落暖砂与绵延沙脊光影，美术馆实体装裱卡"
        actions={
          <button type="button" onClick={() => setSaved(true)} className={GLASS_ACTION_BTN}>
            <Download aria-hidden="true" className="size-3" />
            <span>{saved ? "已保存" : "下载"}</span>
          </button>
        }
      />
      <AiImageReveal
        src="/demos/ai-image-reveal/coast.jpg"
        alt="北欧静湖雾山"
        variant="glass"
        radius="xl"
        aspectRatio={4 / 3}
        badge="4:3 · Glass"
        showReplayButton
        prompt="清晨薄雾山影与镜面海湾，通透毛玻璃浮框"
        actions={
          <button
            type="button"
            aria-pressed={liked}
            onClick={() => setLiked((prev) => !prev)}
            className={GLASS_ACTION_BTN}
          >
            <Heart
              aria-hidden="true"
              className={`size-3 ${liked ? "fill-white text-white" : ""}`}
            />
            <span>{liked ? "已收藏" : "收藏"}</span>
          </button>
        }
      />
    </div>
  );
}
