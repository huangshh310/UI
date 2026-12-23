"use client";

import { OnboardingWebsiteScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_WEBSITE_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function OnboardingWebsiteScreenBasicDemo() {
  return (
    <OnboardingWebsiteScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={ONBOARDING_WEBSITE_SAMPLE_DATA}
      onAddSource={noop}
      onRemoveSource={noop}
      onContinue={noop}
    />
  );
}
