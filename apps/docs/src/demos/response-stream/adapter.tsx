"use client";

import { ResponseStream } from "@matt-ui/motion";
import { COMPLETION_API_PAYLOAD, toResponseStreamData } from "./data";

export default function ResponseStreamAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[32.5rem]">
      <ResponseStream
        data={COMPLETION_API_PAYLOAD}
        adapter={toResponseStreamData}
        showRate
        onCopy={() => {}}
        onRegenerate={() => {}}
        onFeedbackChange={() => {}}
        labels={{
          copyResponse: "Copy response",
          responseCopied: "Copied",
          regenerate: "Regenerate",
          helpful: "Helpful",
          unhelpful: "Not helpful",
          tokensUnit: "tokens",
          rateUnit: "tok/s",
        }}
      />
    </div>
  );
}
