"use client";

import { AiChatSpendScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SPEND_SCREEN_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AiChatSpendScreenBasicDemo() {
  return (
    <AiChatSpendScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SPEND_SCREEN_SAMPLE_DATA}
      onBreakdownByChange={noop}
      onLeversChange={noop}
      onApplyPlan={noop}
      onResetLevers={noop}
      onSendPrompt={noop}
    />
  );
}
