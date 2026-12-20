import { AgentBranches } from "@matt-ui/ui";
import { Q4_REPORT_BRANCHES } from "./data";

export default function AgentBranchesBasic() {
  return (
    <AgentBranches
      className="max-w-[48rem]"
      title="第四季度市场报告"
      data={Q4_REPORT_BRANCHES}
      defaultTime={20}
    />
  );
}
