"use client";

import { AiAnswer } from "@matt-ui/motion";
import { HANGZHOU_OFFSITE_ANSWER } from "./data";

const CONCISE_DATA = {
  ...HANGZHOU_OFFSITE_ANSWER,
  sources: HANGZHOU_OFFSITE_ANSWER.sources?.slice(0, 3),
  followUps: ["对比独院民宿与精品酒店的会议设施差异"],
};

export default function AiAnswerClassicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col gap-6 p-4">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 显式边框浮卡（surface=&quot;classic&quot;）
        </span>
        <AiAnswer data={CONCISE_DATA} surface="classic" />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          无框对话流模式（framed=false，直接融入消息流）
        </span>
        <div className="rounded-xl border border-dashed border-border p-4">
          <AiAnswer data={CONCISE_DATA} framed={false} />
        </div>
      </div>
    </div>
  );
}
