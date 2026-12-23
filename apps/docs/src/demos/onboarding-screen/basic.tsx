"use client";

import { OnboardingScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function OnboardingScreenBasicDemo() {
  return (
    <OnboardingScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={ONBOARDING_SAMPLE_DATA}
      onStepChange={noop}
      onSaveWorkspace={noop}
      onToggleTool={noop}
      onInviteMember={noop}
      onCreateAgent={noop}
      onFinishOnboarding={noop}
    />
  );
}
