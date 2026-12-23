"use client";

import { WorkflowBuilderScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, WORKFLOW_BUILDER_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function WorkflowBuilderScreenBasicDemo() {
  return (
    <WorkflowBuilderScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={WORKFLOW_BUILDER_SAMPLE_DATA}
      onSelectNode={noop}
      onAddNode={noop}
      onUpdateNode={noop}
      onRunWorkflow={noop}
    />
  );
}
