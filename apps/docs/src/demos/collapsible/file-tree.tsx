"use client";

import { Card, Collapsible } from "@matt-ui/ui";
import { FileCode2, Folder } from "lucide-react";

const FILES = ["bubble.tsx", "bubble-parts.tsx", "bubble.variants.ts", "bubble.test.tsx"] as const;

export default function CollapsibleFileTreeDemo() {
  return (
    <Card size="sm" className="w-full max-w-xs p-2 font-mono text-xs">
      <Collapsible
        defaultOpen
        triggerClassName="rounded-lg px-2 py-1.5"
        trigger={
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Folder className="size-3.5 text-info" aria-hidden="true" />
            <span>packages/ui/bubble</span>
          </span>
        }
      >
        <ul className="m-0 flex list-none flex-col gap-1 border-l border-border/80 pl-3">
          {FILES.map((file) => (
            <li
              key={file}
              className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <FileCode2 className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{file}</span>
            </li>
          ))}
        </ul>
      </Collapsible>
    </Card>
  );
}
