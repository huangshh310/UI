import type { BrandRegionsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const BRAND_REGIONS_SAMPLE_DATA: BrandRegionsScreenData = {
  title: "品牌全球地域表现",
  subtitle: "追踪 Nova Cloud 在主要国家与地区 AI 回答中的可见度、声量份额与情感倾向。",
  brandName: "Nova Cloud",
  ranges: [
    { id: "7d", label: "近 7 天" },
    { id: "30d", label: "近 30 天" },
    { id: "90d", label: "近 90 天" },
  ],
  defaultRange: "30d",
  regions: [
    {
      id: "us",
      code: "US",
      name: "美国",
      group: "北美",
      visibility: 86.4,
      visibilityDelta: 4.8,
      shareOfVoice: 39.2,
      shareOfVoiceDelta: 2.3,
      sentiment: 79.5,
      sentimentDelta: 1.6,
      mentions: 24860,
    },
    {
      id: "cn",
      code: "CN",
      name: "中国",
      group: "亚太",
      visibility: 82.1,
      visibilityDelta: 9.4,
      shareOfVoice: 46.8,
      shareOfVoiceDelta: 5.1,
      sentiment: 84.2,
      sentimentDelta: 3.4,
      mentions: 31420,
    },
    {
      id: "gb",
      code: "GB",
      name: "英国",
      group: "欧洲",
      visibility: 75.8,
      visibilityDelta: 2.9,
      shareOfVoice: 34.5,
      shareOfVoiceDelta: 1.2,
      sentiment: 76.4,
      sentimentDelta: 0.8,
      mentions: 12650,
    },
    {
      id: "de",
      code: "DE",
      name: "德国",
      group: "欧洲",
      visibility: 72.3,
      visibilityDelta: -1.2,
      shareOfVoice: 31.6,
      shareOfVoiceDelta: 0.5,
      sentiment: 71.8,
      sentimentDelta: -0.9,
      mentions: 11290,
    },
    {
      id: "jp",
      code: "JP",
      name: "日本",
      group: "亚太",
      visibility: 70.6,
      visibilityDelta: 6.1,
      shareOfVoice: 29.4,
      shareOfVoiceDelta: 3.7,
      sentiment: 81.0,
      sentimentDelta: 2.4,
      mentions: 9840,
    },
    {
      id: "sg",
      code: "SG",
      name: "东南亚",
      group: "亚太",
      visibility: 66.9,
      visibilityDelta: 7.5,
      shareOfVoice: 28.2,
      shareOfVoiceDelta: 4.0,
      sentiment: 78.6,
      sentimentDelta: 2.1,
      mentions: 8410,
    },
    {
      id: "ca",
      code: "CA",
      name: "加拿大",
      group: "北美",
      visibility: 64.2,
      visibilityDelta: 1.8,
      shareOfVoice: 26.5,
      shareOfVoiceDelta: 0.6,
      sentiment: 75.3,
      sentimentDelta: 0.4,
      mentions: 7190,
    },
    {
      id: "au",
      code: "AU",
      name: "澳大利亚",
      group: "大洋洲",
      visibility: 59.4,
      visibilityDelta: 2.2,
      shareOfVoice: 24.1,
      shareOfVoiceDelta: 1.1,
      sentiment: 74.0,
      sentimentDelta: 1.0,
      mentions: 5620,
    },
    {
      id: "fr",
      code: "FR",
      name: "法国",
      group: "欧洲",
      visibility: 55.8,
      visibilityDelta: -2.5,
      shareOfVoice: 21.8,
      shareOfVoiceDelta: -1.4,
      sentiment: 63.5,
      sentimentDelta: -2.2,
      mentions: 6480,
    },
    {
      id: "br",
      code: "BR",
      name: "巴西",
      group: "拉美",
      visibility: 48.2,
      visibilityDelta: 5.9,
      shareOfVoice: 19.4,
      shareOfVoiceDelta: 2.8,
      sentiment: 69.2,
      sentimentDelta: 1.9,
      mentions: 4930,
    },
  ],
};

export interface RawRegionalVisibilityPayload {
  reportTitle: string;
  brand: string;
  items: {
    regionKey: string;
    isoCode: string;
    regionName: string;
    visibilityPct: number;
    visibilityChange: number;
    sovPct: number;
    sovChange: number;
    sentimentScore: number;
    sentimentChange: number;
    citationTotal: number;
  }[];
}

export const RAW_REGIONAL_VISIBILITY_PAYLOAD: RawRegionalVisibilityPayload = {
  reportTitle: "亚太及欧美重点市场引用监测",
  brand: "Atlas Infra",
  items: [
    {
      regionKey: "cn",
      isoCode: "CN",
      regionName: "中国",
      visibilityPct: 81.4,
      visibilityChange: 6.2,
      sovPct: 42.5,
      sovChange: 3.8,
      sentimentScore: 83.1,
      sentimentChange: 2.5,
      citationTotal: 19400,
    },
    {
      regionKey: "us",
      isoCode: "US",
      regionName: "美国",
      visibilityPct: 77.6,
      visibilityChange: 3.1,
      sovPct: 35.0,
      sovChange: 1.9,
      sentimentScore: 76.8,
      sentimentChange: 0.7,
      citationTotal: 15820,
    },
    {
      regionKey: "de",
      isoCode: "DE",
      regionName: "德国",
      visibilityPct: 65.2,
      visibilityChange: 1.4,
      sovPct: 27.3,
      sovChange: 0.9,
      sentimentScore: 72.4,
      sentimentChange: 1.1,
      citationTotal: 8140,
    },
    {
      regionKey: "in",
      isoCode: "IN",
      regionName: "印度",
      visibilityPct: 58.9,
      visibilityChange: 8.7,
      sovPct: 23.8,
      sovChange: 4.3,
      sentimentScore: 79.0,
      sentimentChange: 2.9,
      citationTotal: 7350,
    },
  ],
};
