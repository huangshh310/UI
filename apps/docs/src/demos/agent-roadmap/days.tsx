import { AgentRoadmap } from "@matt-ui/ui";
import { RELEASE_LANES } from "./data";

export default function AgentRoadmapDays() {
  return (
    <AgentRoadmap
      className="mx-auto max-w-[804px]"
      data={RELEASE_LANES}
      title="六月发布计划"
      from="2026-06-01"
      to="2026-06-26"
      today="2026-06-12"
    />
  );
}
