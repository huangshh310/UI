"use client";

import { OnboardingBrandScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, ONBOARDING_BRAND_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function OnboardingBrandScreenBasicDemo() {
  return (
    <OnboardingBrandScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={ONBOARDING_BRAND_SAMPLE_DATA}
      onChangeBrand={noop}
      onBack={noop}
      onContinue={noop}
    />
  );
}
