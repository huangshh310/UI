"use client";

import { CodeBlock } from "@matt-ui/ui";
import { useState } from "react";

const LONG_CODE = `import { Calendar, Card, CardContent } from "@matt-ui/ui";
import { useState } from "react";

export function BookingWidget() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 18));

  return (
    <Card variant="elevated">
      <CardContent>
        <Calendar
          accent="signal"
          captionLayout="dropdown"
          showWeekNumbers
          value={date}
          onValueChange={setDate}
        />
      </CardContent>
    </Card>
  );
}`;

export default function CodeBlockCollapsibleDemo() {
  const [expanded, setExpanded] = useState(false);
  const [copies, setCopies] = useState(0);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <CodeBlock
        code={LONG_CODE}
        filename="booking-widget.tsx"
        language="tsx"
        maxVisibleLines={6}
        expanded={expanded}
        onExpandedChange={setExpanded}
        onCopy={() => setCopies((n) => n + 1)}
      />
      <p className="m-0 text-xs text-muted-foreground">
        {expanded ? "已展开全部代码" : "代码已折叠"} · 已复制 {copies} 次
      </p>
    </div>
  );
}
