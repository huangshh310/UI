"use client";

import { CommentsPanel, type CommentsPanelFilter } from "@matt-ui/ui";
import { useState } from "react";
import { DOC_COMMENTS_RESPONSE, toPanelComments } from "./data";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export default function CommentsPanelAdapterDemo() {
  const [filter, setFilter] = useState<CommentsPanelFilter>("all");

  return (
    <div className="grid w-full min-w-0 max-w-[400px] gap-2">
      <CommentsPanel
        title="Homepage review"
        data={DOC_COMMENTS_RESPONSE}
        adapter={toPanelComments}
        filter={filter}
        onFilterChange={setFilter}
        formatDate={(date) => shortDate.format(date)}
        labels={{
          filterAll: "All",
          filterQuestions: "Questions",
          filterEdits: "Edits",
          noMatches: "Nothing matches this filter",
          daysAgo: (days) => `${days}d ago`,
          hoursAgo: (hours) => `${hours}h ago`,
        }}
      />
      <output className="text-xs text-muted-foreground">当前筛选：{filter}</output>
    </div>
  );
}
