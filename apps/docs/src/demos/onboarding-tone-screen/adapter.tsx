"use client";

import { OnboardingToneScreen, type OnboardingToneScreenData } from "@matt-ui/screens";
import { RAW_TONE_SETUP_PAYLOAD, type RawToneSetupPayload } from "./data";

const adaptToneSetup = (raw: RawToneSetupPayload): OnboardingToneScreenData => ({
  title: raw.header,
  stepNumber: 3,
  totalSteps: 4,
  config: {
    assistantName: raw.assistant.title,
    tone: raw.assistant.style,
    responseLength: "short",
    handoffTargetId: raw.escalation[0]?.code ?? "",
  },
  handoffTargets: raw.escalation.map((item) => ({
    id: item.code,
    name: item.teamName,
    sla: item.window,
  })),
  samplePrompts: raw.quickQuestions,
});

export default function OnboardingToneScreenAdapterDemo() {
  return (
    <OnboardingToneScreen
      data={RAW_TONE_SETUP_PAYLOAD}
      adapter={adaptToneSetup}
      labels={{ continueAction: "保存运维人设并继续" }}
    />
  );
}
