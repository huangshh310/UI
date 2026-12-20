"use client";

import { PromptLibrary } from "@matt-ui/motion";
import { PROMPT_TEMPLATES } from "./data";

export default function PromptLibraryClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[620px]">
      <PromptLibrary
        data={PROMPT_TEMPLATES}
        defaultValue="release-notes"
        labels={{ useAction: "应用模板" }}
        onCopy={() => {}}
        onUse={() => {}}
        surface="classic"
      />
    </div>
  );
}
