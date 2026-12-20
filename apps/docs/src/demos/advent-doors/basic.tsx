"use client";

import { AdventDoors } from "@matt-ui/ui/catalog";
import { useState } from "react";
import { ADVENT_DOORS, ADVENT_TODAY } from "./data";

export default function AdventDoorsBasicDemo() {
  const [opened, setOpened] = useState<number[]>([1]);
  const [log, setLog] = useState("");

  return (
    <div className="grid w-full justify-items-center gap-2">
      <AdventDoors
        title="十二月的小门"
        data={ADVENT_DOORS}
        today={ADVENT_TODAY}
        opened={opened}
        onOpenedChange={setOpened}
        onOpen={(door) => setLog(`领取了第 ${door.day} 天的「${door.label}」`)}
        onLockedClick={(door, daysLeft) => setLog(`第 ${door.day} 扇门还要等 ${daysLeft} 天`)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{log}</output>
    </div>
  );
}
