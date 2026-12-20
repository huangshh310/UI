"use client";

import { PromptLibrary } from "@matt-ui/motion";
import { useState } from "react";
import { PROMPT_TEMPLATES } from "./data";

export default function PromptLibraryBasicDemo() {
  const [applied, setApplied] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[620px] gap-2">
      <PromptLibrary
        templates={PROMPT_TEMPLATES}
        defaultValue="code-review"
        useLabel="填入对话"
        onUse={(prompt) => setApplied(prompt)}
        surface="clean"
      />
      {applied && (
        <p className="m-0 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          已生成提示词：{applied}
        </p>
      )}
    </div>
  );
}
