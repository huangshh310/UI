import { AgentConsensus } from "@matt-ui/ui";
import { QUORUM_CONSENSUS_DATA } from "./data";

export default function QuorumDemo() {
  return (
    <AgentConsensus
      className="max-w-[640px]"
      title="发布评审"
      question="今天是否全量发布？"
      quorum={0.75}
      data={QUORUM_CONSENSUS_DATA}
    />
  );
}
