import type { OnboardingBrandScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const ONBOARDING_BRAND_SAMPLE_DATA: OnboardingBrandScreenData = {
  stepBadge: "步骤 2 / 2 · 品牌身份",
  title: "确认企业名称与常用简称",
  subtitle: "配置企业全称与访客常用简称，右侧将实时预览助手身份卡片与对话开场白。",
  sourceDomain: "nova.example",
  companyName: "星衡智研科技有限公司",
  aliases: ["星衡智研", "星衡"],
  recommendedAliases: ["Nova Studio", "Nova", "Xingheng"],
  greeting: "您好，欢迎联系星衡智研智能助手，请问有哪些产品功能、部署或计费问题需要了解？",
};

export interface RawBrandExtractionPayload {
  pageHeading: string;
  detectedHost: string;
  legalName: string;
  confirmedTags: string[];
  extractedHints: string[];
  openingLine: string;
}

export const RAW_BRAND_EXTRACTION_PAYLOAD: RawBrandExtractionPayload = {
  pageHeading: "核对自动提取的品牌标识",
  detectedHost: "cloudsail.example",
  legalName: "云帆数据协作平台",
  confirmedTags: ["云帆"],
  extractedHints: ["CloudSail", "云帆协作", "CS Platform"],
  openingLine: "您好，这里是云帆数据协作平台智能助手，可为您解答数据接入与权限管理问题。",
};
