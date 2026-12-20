"use client";

/**
 * 示例：Suggestions 垂直追问列表形态（variant="list"），适配回答末尾的深度追问引导。
 */
import { Suggestions } from "@matt-ui/ui";
import { useState } from "react";
import { FOLLOW_UPS } from "./data";

export default function SuggestionListDemo() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2.5">
      <Suggestions
        variant="list"
        surface="default"
        data={FOLLOW_UPS}
        onSelect={(prompt) => setPicked(prompt)}
      />
      {picked && <p className="m-0 font-mono text-xs text-muted-foreground">发起追问：{picked}</p>}
    </div>
  );
}
