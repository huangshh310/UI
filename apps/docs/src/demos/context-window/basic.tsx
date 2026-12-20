"use client";

import Claude from "@lobehub/icons/es/Claude";
import { ContextWindow, type ContextPart } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_CONTEXT_PARTS, INITIAL_CONTEXT_WINDOW_DATA } from "./data";

const ContextWindowBasic = () => {
  const [parts, setParts] = useState<ContextPart[]>(INITIAL_CONTEXT_PARTS);
  const [expanded, setExpanded] = useState<string[]>(["files"]);

  const handleRemoveItem = (partId: string, itemId: string) => {
    setParts((prev) =>
      prev.map((part) =>
        part.id === partId
          ? { ...part, items: part.items?.filter((item) => item.id !== itemId) }
          : part,
      ),
    );
  };

  const handleCompact = async (partId: string) => {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 450));
    setParts((prev) =>
      prev.map((part) =>
        part.id === partId
          ? { ...part, tokens: Math.round((part.tokens ?? 0) * 0.28), compact: false }
          : part,
      ),
    );
  };

  const handleReset = () => {
    setParts(INITIAL_CONTEXT_PARTS);
    setExpanded(["files"]);
  };

  return (
    <div className="flex w-full min-w-0 max-w-[360px] items-start justify-center">
      <ContextWindow
        data={{ ...INITIAL_CONTEXT_WINDOW_DATA, parts }}
        modelIcon={<Claude.Color aria-hidden="true" size={12} />}
        expanded={expanded}
        onExpandedChange={setExpanded}
        onRemoveItem={handleRemoveItem}
        onCompact={handleCompact}
        actionLabel="重置会话"
        onAction={handleReset}
      />
    </div>
  );
};

export default ContextWindowBasic;
