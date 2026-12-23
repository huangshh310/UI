/**
 * SettingsModelsScreen 展示站示例共用数据。
 */
import type { SettingsModelsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_MODELS_SAMPLE_DATA: SettingsModelsScreenData = {
  title: "模型配置",
  subtitle: "统一配置默认对话与图像模型、分地区合规托管模型开关、私有推理端点与自有 API Key。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "models",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置" },
    { id: "privacy", label: "隐私与数据", group: "个人设置" },
    { id: "billing", label: "账单与配额", group: "工作区" },
    { id: "teams", label: "成员与团队", group: "工作区" },
    { id: "models", label: "模型配置", group: "工作区", badge: "6" },
    { id: "security", label: "安全与访问", group: "安全" },
  ],
  defaults: {
    chatModelId: "nova-4",
    imageModelId: "lumen-draw-2",
  },
  regions: [
    {
      id: "cn-compliance",
      name: "国内合规节点",
      complianceTag: "数据本地留存",
      description: "所有提示词、文件解析与审计日志仅在境内合规机房内处理。",
    },
    {
      id: "na-east",
      name: "北美节点",
      complianceTag: "SOC2 Type II",
      description: "适用于跨区域低时延多模态协作与大规模批处理作业。",
    },
    {
      id: "eu-central",
      name: "欧洲节点",
      complianceTag: "GDPR",
      description: "符合欧洲数据驻留与零训练留存协议的隔离推理集群。",
    },
  ],
  models: [
    {
      id: "nova-4",
      name: "Nova-4",
      provider: "Nova Cloud",
      regionId: "cn-compliance",
      capability: "chat",
      contextWindow: "256K 上下文",
      latencyHint: "1.1s 首字",
      description: "面向复杂架构推演、长文档核对与多步工具编排。",
      enabled: true,
      badge: "推荐",
    },
    {
      id: "nova-mini",
      name: "Nova-Mini",
      provider: "Nova Cloud",
      regionId: "cn-compliance",
      capability: "chat",
      contextWindow: "128K 上下文",
      latencyHint: "0.35s 首字",
      description: "高频问答、结构化抽取与实时草稿辅助。",
      enabled: true,
    },
    {
      id: "atlas-vision",
      name: "Atlas-Vision",
      provider: "Atlas Labs",
      regionId: "na-east",
      capability: "vision",
      contextWindow: "128K 上下文",
      latencyHint: "0.9s 首字",
      description: "高精度图表理解、界面走查与多图对比推理。",
      enabled: true,
    },
    {
      id: "helios-embed",
      name: "Helios-Embed 3",
      provider: "Helios Core",
      regionId: "na-east",
      capability: "embedding",
      contextWindow: "32K 上下文",
      description: "知识库语义检索与多语种向量召回。",
      enabled: false,
    },
    {
      id: "lumen-draw-2",
      name: "Lumen-Draw 2",
      provider: "Lumen Studio",
      regionId: "eu-central",
      capability: "image",
      latencyHint: "4.2s 出图",
      description: "高保真产品概念图、插画草稿与局部重绘。",
      enabled: true,
    },
    {
      id: "lumen-draw-fast",
      name: "Lumen-Draw Fast",
      provider: "Lumen Studio",
      regionId: "eu-central",
      capability: "image",
      latencyHint: "1.6s 出图",
      description: "低成本快速方案预览与多变体灵感探索。",
      enabled: true,
    },
  ],
  endpoints: [
    {
      id: "ep-cn-private",
      name: "华东私有推理集群",
      baseUrl: "https://gateway.nova-corp.internal/v1",
      modelId: "nova-4-private",
      regionLabel: "国内合规节点",
      statusLabel: "已连通",
      updatedAt: "2 天前更新",
    },
    {
      id: "ep-eu-dedicated",
      name: "法兰克福专属视觉网关",
      baseUrl: "https://eu-vision.atlas.internal/v1",
      modelId: "atlas-vision-eu",
      regionLabel: "欧洲节点",
      statusLabel: "已连通",
      updatedAt: "上周更新",
    },
  ],
  apiKeys: [
    {
      id: "ak-1",
      name: "生产环境主推理密钥",
      provider: "Nova Cloud",
      maskedKey: "nvsk••••91af",
      createdAt: "创建于 2026-02-10",
      lastUsedAt: "8 分钟前",
      status: "active",
    },
    {
      id: "ak-2",
      name: "图像生成专用密钥",
      provider: "Lumen Studio",
      maskedKey: "lmsk••••4d08",
      createdAt: "创建于 2026-03-04",
      lastUsedAt: "昨天",
      status: "active",
    },
  ],
};

export interface RawModelRegistrySnapshot {
  heading: string;
  defaultChat: string;
  defaultImage: string;
  zones: { code: string; label: string; tag: string }[];
  catalog: {
    id: string;
    name: string;
    vendor: string;
    zoneCode: string;
    kind: "chat" | "image" | "vision";
    active: boolean;
  }[];
  gateways: { id: string; title: string; endpoint: string; target: string }[];
  secrets: { id: string; alias: string; vendor: string; preview: string }[];
}

export const RAW_MODEL_REGISTRY_SNAPSHOT: RawModelRegistrySnapshot = {
  heading: "企业模型路由配置",
  defaultChat: "nova-4",
  defaultImage: "lumen-draw-2",
  zones: [
    { code: "cn", label: "国内合规节点", tag: "本地部署" },
    { code: "eu", label: "欧洲节点", tag: "GDPR" },
  ],
  catalog: [
    {
      id: "nova-4",
      name: "Nova-4",
      vendor: "Nova Cloud",
      zoneCode: "cn",
      kind: "chat",
      active: true,
    },
    {
      id: "lumen-draw-2",
      name: "Lumen-Draw 2",
      vendor: "Lumen Studio",
      zoneCode: "eu",
      kind: "image",
      active: true,
    },
  ],
  gateways: [
    {
      id: "gw-1",
      title: "内网推理代理",
      endpoint: "https://llm.corp.internal/v1",
      target: "nova-4-private",
    },
  ],
  secrets: [
    {
      id: "sec-1",
      alias: "默认托管密钥",
      vendor: "Nova Cloud",
      preview: "nvsk••••3c12",
    },
  ],
};
