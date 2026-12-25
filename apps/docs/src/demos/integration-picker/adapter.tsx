"use client";

import { IntegrationPicker } from "@matt-ui/motion";
import { INTEGRATION_HUB_RESPONSE, toIntegrationPickerData } from "./data";

export default function IntegrationPickerAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[660px]">
      <IntegrationPicker
        title="Integrations"
        data={INTEGRATION_HUB_RESPONSE}
        adapter={toIntegrationPickerData}
        labels={{
          contextPill: "Integrations",
          searchPlaceholder: "Search integrations...",
          searchAria: "Search integrations",
          connectedGroup: "Connected",
          availableGroup: "Available",
          connectedBadge: "Connected",
          noMatches: (query) => `No integrations matching "${query}"`,
          emptySelection: "Select an integration to inspect its capabilities",
          exploreAction: "Explore integration",
          connectAction: "Connect integration",
          disconnectAction: "Disconnect",
          connectedCount: (connected, total) => `${connected} of ${total} connected`,
          moveHint: "to move",
          switchHint: "to switch",
        }}
      />
    </div>
  );
}
