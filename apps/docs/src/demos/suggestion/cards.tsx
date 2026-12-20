"use client";

/**
 * 示例：Suggestions 空态灵感卡片网格与受控分类筛选（variant="cards"）。
 */
import { Suggestions } from "@matt-ui/ui";
import { useState } from "react";
import { STARTER_SUGGESTIONS } from "./data";

export default function SuggestionCardsDemo() {
  const [category, setCategory] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2.5">
      <Suggestions
        variant="cards"
        surface="default"
        data={STARTER_SUGGESTIONS}
        category={category}
        onCategoryChange={setCategory}
        onSelect={(prompt) => setPicked(prompt)}
      />
      <p className="m-0 font-mono text-xs text-muted-foreground">
        当前分类：{category ?? "全部"}
        {picked && ` · 注入指令：${picked}`}
      </p>
    </div>
  );
}
