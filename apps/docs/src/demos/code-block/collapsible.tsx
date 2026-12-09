"use client";

import { CodeBlock } from "@matt-ui/ui";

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
  return (
    <div className="w-full max-w-2xl">
      <CodeBlock
        code={LONG_CODE}
        filename="booking-widget.tsx"
        language="tsx"
        maxVisibleLines={6}
      />
    </div>
  );
}
