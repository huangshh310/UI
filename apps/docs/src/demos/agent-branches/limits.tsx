import { AgentBranches } from "@matt-ui/ui";
import { INDEX_UPDATE_BRANCHES } from "./data";

export default function BranchLimits() {
  return (
    <AgentBranches
      className="max-w-[48rem]"
      title="索引更新"
      defaultPlaying={false}
      defaultTime={30}
      window={30}
      contextLimit={32000}
      data={INDEX_UPDATE_BRANCHES}
    />
  );
}
