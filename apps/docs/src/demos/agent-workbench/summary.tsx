import { AgentWorkbench } from "@matt-ui/ui";
import { WORKBENCH_SUMMARY } from "./data";

export default function AgentWorkbenchSummary() {
  return <AgentWorkbench title="周报工作台" data={WORKBENCH_SUMMARY} />;
}
