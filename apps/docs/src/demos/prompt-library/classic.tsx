"use client";

import { PromptLibrary } from "@matt-ui/motion";
import { PROMPT_TEMPLATES } from "./data";

export default function PromptLibraryClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[620px]">
      <PromptLibrary
        templates={PROMPT_TEMPLATES}
        defaultValue="release-notes"
        useLabel="应用模板"
        surface="classic"
      />
    </div>
  );
}
