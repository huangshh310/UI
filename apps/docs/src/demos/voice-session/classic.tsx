"use client";

import { VoiceSession } from "@matt-ui/motion";
import { CLASSIC_SESSION } from "./data";

export default function VoiceSessionClassic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <VoiceSession
        budgetMs={750}
        data={CLASSIC_SESSION}
        subtitle="Classic 外观 · 超预算告警示例"
        surface="classic"
        title="语音日程调度"
      />
    </div>
  );
}
