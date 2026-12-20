"use client";

/**
 * 示例：Suggestions 直接接收后端原始响应，经 adapter 转换为 SuggestionItem[]，并覆盖分类文案。
 */
import { Suggestions, type SuggestionItem } from "@matt-ui/ui";
import { useState } from "react";
import { PROMPT_TEMPLATE_RESPONSE, type PromptTemplateResponse } from "./data";

const toSuggestions = (res: PromptTemplateResponse): SuggestionItem[] =>
  res.templates.map((tpl) => ({
    id: tpl.template_id,
    label: tpl.title,
    description: tpl.summary,
    prompt: tpl.body,
    category: tpl.topic,
    badge: tpl.hot ? "热门" : undefined,
  }));

export default function SuggestionAdapterDemo() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2.5">
      <Suggestions
        variant="cards"
        columns={3}
        data={PROMPT_TEMPLATE_RESPONSE}
        adapter={toSuggestions}
        labels={{ allCategory: "全部模板", categoryGroup: "按主题筛选模板" }}
        onSelect={(prompt) => setPicked(prompt)}
      />
      {picked && <p className="m-0 font-mono text-xs text-muted-foreground">注入指令：{picked}</p>}
    </div>
  );
}
