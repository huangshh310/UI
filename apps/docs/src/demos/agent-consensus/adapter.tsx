"use client";

import { AgentConsensus } from "@matt-ui/ui";
import { useState } from "react";
import { CONSENSUS_POLL_RESPONSE, toConsensusData } from "./data";

export default function AgentConsensusAdapterDemo() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="grid w-full max-w-[640px] gap-2">
      <AgentConsensus
        title="Architecture Poll"
        question="Where should read traffic be served?"
        data={CONSENSUS_POLL_RESPONSE}
        adapter={toConsensusData}
        onOptionSelect={(option) => setPicked(option.label)}
        labels={{
          agentsList: "Reviewers",
          optionsList: "Proposals",
          dissentList: "Objections",
          thinking: "Thinking",
          voteCount: (count) => `${count} votes`,
          consensusReached: "Consensus",
          agreedRatio: (agreed, total) => `${agreed}/${total} agreed`,
          noConsensus: "No consensus",
          dissentPrefix: "objects: ",
        }}
      />
      {picked && <p className="m-0 text-xs text-muted-foreground">Selected proposal: {picked}</p>}
    </div>
  );
}
