"use client";

import { InlineDiff } from "@matt-ui/ui";
import { useState } from "react";
import { RELEASE_ORIGINAL, RELEASE_SUGGESTED } from "./data";

const InlineDiffBasic = () => {
  const [result, setResult] = useState("");
  return (
    <div className="mx-auto grid w-full max-w-[520px] gap-3">
      <InlineDiff
        label="AI 改写建议 · 精简发布通知"
        original={RELEASE_ORIGINAL}
        suggested={RELEASE_SUGGESTED}
        onDone={setResult}
      />
      {result && <output className="text-sm text-muted-foreground">onDone　{result}</output>}
    </div>
  );
};

export default InlineDiffBasic;
