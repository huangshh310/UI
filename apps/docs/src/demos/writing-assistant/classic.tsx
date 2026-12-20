"use client";

import { WritingAssistant } from "@matt-ui/motion";

export function WritingAssistantClassic() {
  return (
    <div className="mx-auto w-full max-w-[26rem]">
      <WritingAssistant
        greeting="选择常用模板或直接输入草稿"
        name="文案副驾"
        placeholder="输入需改写的段落…"
        suggestions={["提炼三点摘要", "改写为发布说明"]}
        surface="classic"
        tagline="Classic 胶囊输入栏外观"
      />
    </div>
  );
}
