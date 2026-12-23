"use client";

import { PromptExplorerScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, PROMPT_EXPLORER_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function PromptExplorerScreenBasicDemo() {
  return (
    <PromptExplorerScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={PROMPT_EXPLORER_SAMPLE_DATA}
      onAnalyzePrompt={noop}
      onInspectPrompt={noop}
      onBookmarkPrompt={noop}
    />
  );
}
