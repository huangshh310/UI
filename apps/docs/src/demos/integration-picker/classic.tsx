"use client";

import { DEFAULT_INTEGRATION_PICKER_DATA, IntegrationPicker } from "@matt-ui/motion";

export default function IntegrationPickerClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[660px]">
      <IntegrationPicker
        data={DEFAULT_INTEGRATION_PICKER_DATA}
        defaultSelected="crm"
        action="connect"
        surface="classic"
      />
    </div>
  );
}
