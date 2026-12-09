"use client";

import { Badge, Button, EmptyState } from "@matt-ui/ui";
import { RotateCcw, SearchX } from "lucide-react";
import { useState } from "react";

const SUGGESTIONS = ["青瓷冰裂", "磨砂玻璃", "草木灰釉"] as const;

export default function EmptyStateSearchEmptyDemo() {
  const [query, setQuery] = useState("景德镇冰裂纹");

  if (query !== "景德镇冰裂纹") {
    return (
      <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border border-solid border-border bg-card p-6 text-center">
        <Badge variant="signal">已命中 12 组样本</Badge>
        <p className="m-0 text-sm text-foreground">当前筛选关键词：「{query}」</p>
        <Button size="sm" variant="outline" onClick={() => setQuery("景德镇冰裂纹")}>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>恢复无结果空态</span>
        </Button>
      </div>
    );
  }

  return (
    <EmptyState
      variant="card"
      className="w-full max-w-md"
      icon={<SearchX className="size-5" aria-hidden="true" />}
      title={`未找到与「${query}」匹配的样本`}
      description="可以尝试更换关键词，或点击下方推荐标签快速浏览。"
      action={
        <div className="flex flex-wrap justify-center gap-1.5">
          {SUGGESTIONS.map((tag) => (
            <Button key={tag} size="sm" variant="outline" onClick={() => setQuery(tag)}>
              {tag}
            </Button>
          ))}
        </div>
      }
    />
  );
}
