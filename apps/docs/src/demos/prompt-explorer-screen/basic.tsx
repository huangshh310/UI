"use client";

import { PromptExplorerScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, PROMPT_EXPLORER_SAMPLE_DATA } from "./data";

export default function PromptExplorerScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <PromptExplorerScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={PROMPT_EXPLORER_SAMPLE_DATA}
        onAnalyzePrompt={(payload) =>
          setLastEvent(
            `分析提示词：「${payload.query || "全部主题"}」（地区=${payload.region} · 模型=${payload.model}）`,
          )
        }
        onInspectPrompt={(item) =>
          setLastEvent(`深度分析提问：「${item.prompt}」（月搜索量 ${item.monthlyVolume}）`)
        }
        onBookmarkPrompt={(item, bookmarked) =>
          setLastEvent(`${bookmarked ? "已收藏" : "已取消收藏"}提示词：「${item.prompt}」`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
