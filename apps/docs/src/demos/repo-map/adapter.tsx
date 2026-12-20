"use client";

import { RepoMap } from "@matt-ui/ui";
import { toRepoMapData, WORKSPACE_TREE_SNAPSHOT } from "./data";

export default function RepoMapAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[780px]">
      <RepoMap
        title={WORKSPACE_TREE_SNAPSHOT.repo}
        branch={WORKSPACE_TREE_SNAPSHOT.ref}
        data={WORKSPACE_TREE_SNAPSHOT}
        adapter={toRepoMapData}
        palette={["var(--ui-signal)", "var(--ui-success)", "var(--ui-warning)"]}
        formatValue={(v) => new Intl.NumberFormat("en-US", { notation: "compact" }).format(v)}
        searchable
        inspectable
        labels={{
          changedSummary: (changed, total) => `${changed} / ${total} modified`,
          searchPlaceholder: "Filter path...",
          linesUnit: (count) => `${count} LOC`,
          editing: "editing",
          reading: "reading",
          closeInspector: "Close inspector",
        }}
      />
    </div>
  );
}
