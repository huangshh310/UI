import type { IntegrationSettingsValues } from "@matt-ui/motion";

export const STORE_INTEGRATION_META = {
  name: "线上商城店铺",
  count: 128,
  meta: "连接于 2026年3月4日 09:12",
  siteHint: "来自「设置 › 域名管理」的主站点域名",
} as const;

export const BASIC_DEFAULT_VALUES: Partial<IntegrationSettingsValues> = {
  enabled: true,
  siteUrl: "mall.nova.example",
  timeZone: "(GMT +08:00) 上海",
  apiKey: "",
};

export const CLASSIC_DEFAULT_VALUES: Partial<IntegrationSettingsValues> = {
  enabled: true,
  siteUrl: "eu.nova.example",
  timeZone: "(GMT +01:00) 柏林",
  apiKey: "nova_key_4c89a2f0e17b36d59012c4e8a7f19d3e",
};

export const CONTROLLED_INITIAL_VALUES: IntegrationSettingsValues = {
  enabled: true,
  siteUrl: "mall.nova.example",
  timeZone: "(GMT +08:00) 上海",
  apiKey: "nova_key_9a20b5d4e71c3f8a6204b9d1e5c87f24",
};
