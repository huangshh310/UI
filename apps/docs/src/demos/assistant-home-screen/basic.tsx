"use client";

import { AssistantHomeScreen } from "@matt-ui/screens";
import { ASSISTANT_HOME_SAMPLE_DATA, ASSISTANT_HOME_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function AssistantHomeScreenBasicDemo() {
  return (
    <AssistantHomeScreen
      shell="inset"
      shellData={ASSISTANT_HOME_SHELL_DATA}
      data={ASSISTANT_HOME_SAMPLE_DATA}
      onToggleTool={noop}
      onModelChange={noop}
      onToggleApp={noop}
      onSelectSuggestion={noop}
      onSendPrompt={noop}
    />
  );
}
