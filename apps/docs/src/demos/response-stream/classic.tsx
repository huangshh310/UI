"use client";

import { ResponseStream, type ResponseFeedback } from "@matt-ui/motion";
import { useState } from "react";
import { CLASSIC_RESPONSE_DATA } from "./data";

export default function ResponseStreamClassic() {
  const [feedback, setFeedback] = useState<ResponseFeedback>("up");
  return (
    <div className="mx-auto flex w-full max-w-[32.5rem] flex-col gap-3">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-full bg-card px-4 py-2 text-sm leading-5 text-card-foreground shadow-xs ring-1 ring-border">
          给我一个按组织 ID 灰度的示例代码
        </div>
      </div>
      <ResponseStream
        surface="classic"
        data={CLASSIC_RESPONSE_DATA}
        showRate
        feedback={feedback}
        onFeedbackChange={setFeedback}
        onCopy={() => {}}
        onRegenerate={() => {}}
      />
    </div>
  );
}
