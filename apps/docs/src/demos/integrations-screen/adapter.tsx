"use client";

import { IntegrationsScreen, type IntegrationsScreenData } from "@matt-ui/screens";
import { RAW_CONNECTOR_CATALOG, type RawConnectorCatalog } from "./data";

const adaptConnectorCatalog = (raw: RawConnectorCatalog): IntegrationsScreenData => ({
  title: raw.pageTitle,
  integrations: raw.plugins.map((plugin) => ({
    id: plugin.code,
    name: plugin.displayName,
    categoryId: plugin.domainCode,
    categoryLabel: plugin.domainTitle,
    description: plugin.summary,
    status: plugin.linked ? "connected" : "disconnected",
    docsUrl: plugin.manualUrl,
  })),
});

export default function IntegrationsScreenAdapterDemo() {
  return (
    <IntegrationsScreen
      data={RAW_CONNECTOR_CATALOG}
      adapter={adaptConnectorCatalog}
      labels={{
        connectAction: "启用连接器",
        configureAction: "参数设置",
      }}
    />
  );
}
