"use client";

import { AiAgentCockpitBlock } from "@matt-ui/motion";
import { COCKPIT_API_PAYLOAD, toCockpitData } from "./data";

export default function AiAgentCockpitBlockAdapterDemo() {
  return (
    <div className="w-full max-w-4xl">
      <AiAgentCockpitBlock
        title="Multimodal Agent Cockpit"
        subtitle="Session metrics and reasoning steps adapted from backend API."
        data={COCKPIT_API_PAYLOAD}
        adapter={toCockpitData}
        formatValue={(tokens) => `${tokens.toLocaleString("en-US")} tok`}
        labels={{
          modeChat: "Chat",
          modeVoice: "Voice",
          modeResearch: "Research",
          badgeChat: "Ready",
          badgeVoice: "Voice live",
          badgeResearch: "Reasoning",
          tokensPrefix: "Used",
          voiceChannelTitle: "Live Voice Channel",
          voiceOnline: "Online",
          voiceStandby: "Standby",
          quickPromptsLabel: "Quick prompts",
          promptPlaceholder: "Enter a prompt…",
          runAction: "Run",
          lastPromptPrefix: "Latest: ",
        }}
        onRunPrompt={() => {}}
      />
    </div>
  );
}
