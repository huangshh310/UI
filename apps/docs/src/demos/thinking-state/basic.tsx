"use client";

import { ThinkingState } from "@matt-ui/motion";
import { useState } from "react";
import { GATEWAY_STEPS } from "./data";

export default function ThinkingStateBasic() {
  const [message, setMessage] = useState("");
  return (
    <div className="mx-auto flex w-full max-w-[30rem] flex-col gap-3">
      <div className="self-end rounded-2xl rounded-br-md bg-muted/85 px-3.5 py-2 text-xs leading-5 text-foreground">
        核查多活架构下最近一次网关延迟抖动的根因与修复建议。
      </div>
      <ThinkingState
        data={GATEWAY_STEPS}
        labels={{ done: "推理完成" }}
        loop
        stepMs={1200}
        onDone={(seconds) => setMessage(`本轮推理耗时 ${seconds} 秒`)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
