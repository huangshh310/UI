"use client";

import { SettingsModelsScreen, type SettingsModelsScreenData } from "@matt-ui/screens";
import { RAW_MODEL_REGISTRY_SNAPSHOT, type RawModelRegistrySnapshot } from "./data";

const adaptModelRegistrySnapshot = (raw: RawModelRegistrySnapshot): SettingsModelsScreenData => ({
  title: raw.heading,
  defaults: {
    chatModelId: raw.defaultChat,
    imageModelId: raw.defaultImage,
  },
  regions: raw.zones.map((zone) => ({
    id: zone.code,
    name: zone.label,
    complianceTag: zone.tag,
  })),
  models: raw.catalog.map((item) => ({
    id: item.id,
    name: item.name,
    provider: item.vendor,
    regionId: item.zoneCode,
    capability: item.kind,
    enabled: item.active,
  })),
  endpoints: raw.gateways.map((gateway) => ({
    id: gateway.id,
    name: gateway.title,
    baseUrl: gateway.endpoint,
    modelId: gateway.target,
  })),
  apiKeys: raw.secrets.map((secret) => ({
    id: secret.id,
    name: secret.alias,
    provider: secret.vendor,
    maskedKey: secret.preview,
    status: "active",
  })),
});

export default function SettingsModelsScreenAdapterDemo() {
  return (
    <SettingsModelsScreen
      data={RAW_MODEL_REGISTRY_SNAPSHOT}
      adapter={adaptModelRegistrySnapshot}
      labels={{ addEndpointAction: "登记私有端点" }}
    />
  );
}
