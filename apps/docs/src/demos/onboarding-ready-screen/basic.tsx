"use client";

import { OnboardingReadyScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_READY_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function OnboardingReadyScreenBasicDemo() {
  return (
    <OnboardingReadyScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={ONBOARDING_READY_SAMPLE_DATA}
      onEditSection={noop}
      onBack={noop}
      onLaunchAssistant={noop}
    />
  );
}
