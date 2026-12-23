"use client";

import { OnboardingReadyScreen, type OnboardingReadyScreenData } from "@matt-ui/screens";
import { RAW_READY_REVIEW_PAYLOAD, type RawReadyReviewPayload } from "./data";

const adaptReadyReview = (raw: RawReadyReviewPayload): OnboardingReadyScreenData => ({
  title: raw.pageTitle,
  stepNumber: 4,
  totalSteps: 4,
  sources: raw.docs.map((doc) => ({
    id: doc.id,
    name: doc.title,
    itemCount: doc.count,
    status: "ready",
  })),
  brand: {
    name: raw.brandInfo.fullName,
    shortName: raw.brandInfo.shortName,
    domain: raw.brandInfo.host,
  },
  tone: {
    assistantName: raw.persona.name,
    toneLabel: raw.persona.style,
    lengthLabel: raw.persona.length,
  },
  handoff: {
    targetName: raw.escalation.group,
    sla: raw.escalation.sla,
    triggers: raw.escalation.rules,
  },
});

export default function OnboardingReadyScreenAdapterDemo() {
  return (
    <OnboardingReadyScreen
      data={RAW_READY_REVIEW_PAYLOAD}
      adapter={adaptReadyReview}
      labels={{ launchAssistantAction: "激活运维助手并进入控制台" }}
    />
  );
}
