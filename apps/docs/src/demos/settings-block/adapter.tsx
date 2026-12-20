"use client";

import { SettingsBlock } from "@matt-ui/ui";
import { toSettingsBlockData, WORKSPACE_API_RESPONSE } from "./data";

export default function SettingsBlockAdapterDemo() {
  return (
    <SettingsBlock
      title="Workspace settings"
      description="Regions and publishers come from your own API, mapped by an adapter."
      data={WORKSPACE_API_RESPONSE}
      adapter={toSettingsBlockData}
      defaultValue={{ region: "us-east-1" }}
      onSave={() => {}}
      labels={{
        regionTitle: "Default region",
        regionDescription: "Used for new edge functions and static sites.",
        regionField: "Region",
        membersTitle: "Publishers",
        membersOnline: (count) => `${count} online`,
        membersSummary: (count) => `${count} members can publish.`,
        notificationsTitle: "Notifications",
        releaseAlert: "Release alerts",
        releaseAlertDescription: "Notify when a production build fails or rolls back.",
        auditAlert: "Accessibility audit",
        auditAlertDescription: "Send a daily axe contrast summary for both themes.",
        dirty: "Unsaved changes",
        saved: "Settings saved",
        idle: "Changes apply after saving",
        reset: "Reset",
        save: "Save settings",
      }}
    />
  );
}
