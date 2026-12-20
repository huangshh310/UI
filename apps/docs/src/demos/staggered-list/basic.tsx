"use client";

import { StaggeredList } from "@matt-ui/motion";
import { Badge, Button } from "@matt-ui/ui";
import { useState } from "react";
import { STAGGERED_FILTERS, STAGGERED_TASKS } from "./data";

export default function StaggeredListBasicDemo() {
  const [filter, setFilter] = useState<"all" | "quality" | "release">("all");
  const visibleItems =
    filter === "all" ? STAGGERED_TASKS : STAGGERED_TASKS.filter((item) => item.category === filter);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-1.5">
        {STAGGERED_FILTERS.map((tab) => (
          <Button
            key={tab.id}
            size="sm"
            variant={filter === tab.id ? "primary" : "outline"}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>
      <StaggeredList variant="fade-up" staggerMs={45} distance={12}>
        {visibleItems.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-2xl border border-solid border-border/90 bg-card px-4 py-3 text-xs shadow-xs"
          >
            <span className="font-medium text-foreground">{item.title}</span>
            <Badge variant="secondary" className="font-mono text-[11px]">
              {item.meta}
            </Badge>
          </div>
        ))}
      </StaggeredList>
    </div>
  );
}
