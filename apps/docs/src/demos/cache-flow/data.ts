import type { CacheFlowData, CacheModel, CacheRange } from "@matt-ui/motion";

const MODELS_BASE: readonly CacheModel[] = [
  { id: "fast", name: "极速模型", share: 0.68, errorRate: 0.012 },
  { id: "flagship", name: "旗舰大模型", share: 0.32, errorRate: 0.038 },
];

export const CACHE_FLOW_RANGES: readonly CacheRange[] = [
  {
    id: "24h",
    label: "24h",
    long: "24 小时",
    snapshot: {
      previousHitRate: 0.631,
      sources: [
        { id: "ticket", name: "工单窗口", rate: 218, hitRate: 0.71 },
        { id: "im", name: "企业即时通", rate: 164, hitRate: 0.65 },
        { id: "api", name: "开放接口", rate: 108, hitRate: 0.54 },
      ],
      models: MODELS_BASE,
    },
  },
  {
    id: "7d",
    label: "7d",
    long: "7 天",
    snapshot: {
      previousHitRate: 0.606,
      sources: [
        { id: "ticket", name: "工单窗口", rate: 192, hitRate: 0.68 },
        { id: "im", name: "企业即时通", rate: 145, hitRate: 0.62 },
        { id: "api", name: "开放接口", rate: 100, hitRate: 0.501 },
      ],
      models: MODELS_BASE,
    },
  },
  {
    id: "30d",
    label: "30d",
    long: "30 天",
    snapshot: {
      previousHitRate: 0.594,
      sources: [
        { id: "ticket", name: "工单窗口", rate: 174, hitRate: 0.64 },
        { id: "im", name: "企业即时通", rate: 132, hitRate: 0.58 },
        { id: "api", name: "开放接口", rate: 94, hitRate: 0.47 },
      ],
      models: MODELS_BASE,
    },
  },
];

export const CACHE_FLOW_SAMPLE_DATA: CacheFlowData = {
  title: "语义缓存分流",
  subtitle: "多渠道实时命中与模型路由",
  agent: "semantic-cache-router",
  ranges: CACHE_FLOW_RANGES,
};
