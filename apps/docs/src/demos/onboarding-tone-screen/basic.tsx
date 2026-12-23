"use client";

import { OnboardingToneScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_TONE_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function OnboardingToneScreenBasicDemo() {
  return (
    <OnboardingToneScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={ONBOARDING_TONE_SAMPLE_DATA}
      onChangeConfig={noop}
      onSendTestPrompt={noop}
      onBack={noop}
      onContinue={noop}
    />
  );
}
