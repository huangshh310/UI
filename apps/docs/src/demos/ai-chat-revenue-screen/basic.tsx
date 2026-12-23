"use client";

import { AiChatRevenueScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, REVENUE_SCREEN_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AiChatRevenueScreenBasicDemo() {
  return (
    <AiChatRevenueScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={REVENUE_SCREEN_SAMPLE_DATA}
      onViewChange={noop}
      onRangeChange={noop}
      onSelectPoint={noop}
      onSelectRegion={noop}
      onSendPrompt={noop}
      onExport={noop}
    />
  );
}
