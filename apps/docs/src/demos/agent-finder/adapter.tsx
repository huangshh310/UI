"use client";

import { AgentFinder, type AgentFinderView } from "@matt-ui/motion";
import { useState } from "react";
import { RUN_RECORDS, toFinderAgents } from "./data";

export default function AgentFinderAdapterDemo() {
  const [view, setView] = useState<AgentFinderView>("list");
  const [query, setQuery] = useState("");

  return (
    <AgentFinder
      className="w-full min-w-0 max-w-[804px]"
      title="Nightly run"
      subtitle={`${view === "list" ? "List" : "Icons"} view${query ? ` · "${query}"` : ""}`}
      data={RUN_RECORDS}
      adapter={toFinderAgents}
      view={view}
      onViewChange={setView}
      query={query}
      onQueryChange={setQuery}
      formatValue={(value, kind) =>
        kind === "cost" ? `US$${value.toFixed(2)}` : `${(value / 1000).toFixed(1)}k`
      }
      labels={{
        search: "Search",
        viewIcons: "Icons",
        viewList: "List",
        folderEmpty: "This folder is empty",
        noMatch: "No matching items",
      }}
    />
  );
}
