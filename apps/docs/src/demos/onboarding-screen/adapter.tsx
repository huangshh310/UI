"use client";

import { OnboardingScreen, type OnboardingScreenData } from "@matt-ui/screens";
import { RAW_WORKSPACE_SETUP_PAYLOAD, type RawWorkspaceSetupPayload } from "./data";

const adaptWorkspaceSetup = (raw: RawWorkspaceSetupPayload): OnboardingScreenData => ({
  title: raw.heading,
  workspace: { name: raw.orgTitle, teamSize: raw.sizeTier },
  tools: raw.integrations.map((item) => ({
    id: item.key,
    name: item.label,
    description: item.summary,
    enabled: item.active,
  })),
  members: raw.collaborators.map((item) => ({
    id: item.uid,
    email: item.mail,
    role: item.access,
    status: "sent",
  })),
  agent: {
    name: raw.starterBot.title,
    role: raw.starterBot.mission,
  },
});

export default function OnboardingScreenAdapterDemo() {
  return (
    <OnboardingScreen
      data={RAW_WORKSPACE_SETUP_PAYLOAD}
      adapter={adaptWorkspaceSetup}
      labels={{ finishOnboardingAction: "启动云帆工作台" }}
    />
  );
}
