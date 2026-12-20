"use client";

import { WritingAssistant } from "@matt-ui/motion";

export function WritingAssistantBasic() {
  return (
    <div className="mx-auto w-full max-w-[26rem]">
      <WritingAssistant
        greeting="今天想一起打磨哪段文字？"
        name="墨羽助手"
        placeholder="输入写作指令，或点击右侧语音听写…"
        suggestions={["润色这封邮件", "精简内容篇幅", "调整专业语气", "起草一封回复"]}
        tagline="你的嵌入式写作搭档"
      />
    </div>
  );
}
