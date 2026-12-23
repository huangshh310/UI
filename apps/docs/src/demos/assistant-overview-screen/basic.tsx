"use client";

import { AssistantOverviewScreen } from "@matt-ui/screens";
import { ASSISTANT_OVERVIEW_SAMPLE_DATA, ASSISTANT_OVERVIEW_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function AssistantOverviewScreenBasicDemo() {
  return (
    <AssistantOverviewScreen
      shell="inset"
      shellData={ASSISTANT_OVERVIEW_SHELL_DATA}
      data={ASSISTANT_OVERVIEW_SAMPLE_DATA}
      onQuickPrompt={noop}
      onSelectDay={noop}
      onOpenChat={noop}
      onOpenFile={noop}
      onManageQuota={noop}
    />
  );
}
