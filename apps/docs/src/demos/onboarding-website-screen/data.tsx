import type { OnboardingWebsiteScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const ONBOARDING_WEBSITE_SAMPLE_DATA: OnboardingWebsiteScreenData = {
  stepBadge: "步骤 1 / 2 · 知识来源",
  title: "连接官网与文档知识来源",
  subtitle: "添加企业官网、技术文档与帮助中心域名，AI 助手将自动抓取页面并构建可引用知识库。",
  tableTitle: "知识库索引表",
  tableSubtitle: "新增或移除来源域名时，右侧表格会实时更新抓取队列与页面统计。",
  suggestedUrls: [
    { url: "https://status.nova.example", category: "help", label: "服务状态页" },
    { url: "https://changelog.nova.example", category: "blog", label: "产品更新日志" },
    { url: "https://api.nova.example/reference", category: "docs", label: "API 参考文档" },
  ],
  sources: [
    {
      id: "ws-home",
      url: "https://nova.example",
      hostname: "nova.example",
      category: "website",
      status: "indexed",
      pageCount: 38,
    },
    {
      id: "ws-docs",
      url: "https://docs.nova.example",
      hostname: "docs.nova.example",
      category: "docs",
      status: "indexing",
      pageCount: 124,
    },
    {
      id: "ws-help",
      url: "https://help.nova.example",
      hostname: "help.nova.example",
      category: "help",
      status: "queued",
      pageCount: 0,
    },
  ],
};

export interface RawCrawlFeedPayload {
  stepTitle: string;
  summary: string;
  domains: {
    key: string;
    href: string;
    group: "website" | "docs" | "help";
    state: "indexed" | "indexing" | "queued";
    docsCount: number;
  }[];
}

export const RAW_CRAWL_FEED_PAYLOAD: RawCrawlFeedPayload = {
  stepTitle: "导入云帆文档站点",
  summary: "将公开文档与客户支持中心地址映射为助手检索源。",
  domains: [
    {
      key: "d-1",
      href: "https://cloudsail.example",
      group: "website",
      state: "indexed",
      docsCount: 22,
    },
    {
      key: "d-2",
      href: "https://docs.cloudsail.example/guide",
      group: "docs",
      state: "indexing",
      docsCount: 64,
    },
  ],
};
