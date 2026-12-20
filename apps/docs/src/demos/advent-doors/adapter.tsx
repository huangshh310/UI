"use client";

import { AdventDoors } from "@matt-ui/ui/catalog";
import { CAMPAIGN_RESPONSE, toAdventDoors } from "./data";

export default function AdventDoorsAdapterDemo() {
  return (
    <AdventDoors
      title="Daily rewards"
      data={CAMPAIGN_RESPONSE}
      adapter={toAdventDoors}
      today={3}
      columns={3}
      labels={{
        remaining: (count) => `${count} rewards ready`,
        locked: (daysLeft) => `Unlocks in ${daysLeft} days`,
        door: (day, state) => `Day ${day}, ${state}`,
      }}
    />
  );
}
