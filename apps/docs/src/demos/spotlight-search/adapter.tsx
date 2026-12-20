"use client";

import { SpotlightSearch } from "@matt-ui/motion";
import { useState } from "react";
import { SEARCH_API_RESPONSE, toSpotlightData } from "./data";

export default function SpotlightSearchAdapterDemo() {
  const [selected, setSelected] = useState("No item selected");

  return (
    <div className="flex flex-col items-center gap-2.5">
      <SpotlightSearch
        triggerLabel="Search docs…"
        shortcutHint="⌘K"
        data={SEARCH_API_RESPONSE}
        adapter={toSpotlightData}
        labels={{
          dialogTitle: "Documentation search",
          inputAriaLabel: "Search documentation",
          placeholder: "Search guides, API keys, webhooks…",
          allCategory: "All",
          recentPrefix: "Recent:",
          clearSearch: "Clear query",
          noMatch: "No matching articles",
          navigateHint: "Navigate",
          openHint: "Open",
          resultCount: (count) => `${count} results`,
        }}
        onSelect={(item) => setSelected(item.title)}
      />
      <span className="font-mono text-xs text-muted-foreground">Selected: {selected}</span>
    </div>
  );
}
