"use client";

import { AiChatWorkflowScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, WORKFLOW_SCREEN_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AiChatWorkflowScreenBasicDemo() {
  return (
    <AiChatWorkflowScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={WORKFLOW_SCREEN_SAMPLE_DATA}
      onSelectNode={noop}
      onSelectSampleRow={noop}
      onApplyFix={noop}
      onRunSampleTest={noop}
      onApproveProduction={noop}
      onSendMessage={noop}
    />
  );
}
