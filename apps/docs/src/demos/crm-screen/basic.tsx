"use client";

import { CrmScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, CRM_SCREEN_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function CrmScreenBasicDemo() {
  return (
    <CrmScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={CRM_SCREEN_SAMPLE_DATA}
      onSelectView={noop}
      onCreateView={noop}
      onCloseView={noop}
      onSelectStage={noop}
      onSelectCompany={noop}
      onEditRecord={noop}
      onCreateCompany={noop}
    />
  );
}
