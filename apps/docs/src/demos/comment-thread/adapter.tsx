"use client";

import { CommentThread } from "@matt-ui/ui";
import { REVIEW_API_RESPONSE, toThreadMessages } from "./data";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export default function CommentThreadAdapterDemo() {
  return (
    <CommentThread
      className="max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0"
      title="Pricing review"
      data={REVIEW_API_RESPONSE}
      adapter={toThreadMessages}
      formatDate={(date) => shortDate.format(date)}
      labels={{
        messageCount: (count) => `${count} messages`,
        daysAgo: (days) => `${days}d ago`,
        hoursAgo: (hours) => `${hours}h ago`,
        reaction: (emoji, count) => `${emoji} ${count} reactions`,
      }}
    />
  );
}
