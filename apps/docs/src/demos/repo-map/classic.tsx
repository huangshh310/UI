"use client";

import { RepoMap } from "@matt-ui/ui";
import { REPO_MAP_CLASSIC_DATA } from "./data";

export default function RepoMapClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[780px]">
      <RepoMap
        surface="classic"
        title="acme/web"
        branch="feat/session-rotation"
        data={REPO_MAP_CLASSIC_DATA}
      />
    </div>
  );
}
