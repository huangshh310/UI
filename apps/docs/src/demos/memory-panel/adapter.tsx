"use client";

import { MemoryPanel } from "@matt-ui/ui";
import { RAW_MEMORY_RECORDS, toMemoryItems } from "./data";

export default function MemoryPanelAdapterDemo() {
  return (
    <MemoryPanel
      title="Assistant Memory"
      data={RAW_MEMORY_RECORDS}
      adapter={toMemoryItems}
      maxHeight={260}
      labels={{
        useMemory: "Use memory",
        disabledNote: "New chats will not read or store memories. Existing entries stay intact.",
        all: "All",
        paused: "Paused",
        edit: "Edit",
        pause: "Pause",
        resume: "Resume",
        forget: "Forget",
        search: "Search memories",
        closeSearch: "Close search",
        newMemory: "New memory",
        save: "Save",
        cancel: "Cancel",
        countUnit: "memories",
        pausedCount: (count) => `${count} paused`,
      }}
    />
  );
}
