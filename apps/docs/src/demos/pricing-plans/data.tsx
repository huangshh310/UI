import type { PricingIntegrationIcon, PricingPlanItem, PricingPlansData } from "@matt-ui/motion";
import {
  BarChart3,
  Calendar,
  CreditCard,
  Eye,
  FileText,
  Folder,
  Mail,
  MessageSquare,
  Share2,
  Users,
} from "lucide-react";

const INTEGRATION_ICONS: readonly PricingIntegrationIcon[] = [
  { name: "流量分析", icon: <BarChart3 strokeWidth={1.9} />, accent: "#ea580c" },
  { name: "支付结算", icon: <CreditCard strokeWidth={1.9} />, accent: "#5b5ce6", filled: true },
  { name: "邮件服务", icon: <Mail strokeWidth={1.9} />, accent: "#dc2626" },
  { name: "团队协作", icon: <MessageSquare strokeWidth={1.9} />, accent: "#059669" },
  { name: "日程同步", icon: <Calendar strokeWidth={1.9} />, accent: "#2563eb" },
  { name: "客户管理", icon: <Share2 strokeWidth={1.9} />, accent: "#d97706" },
  { name: "知识文档", icon: <FileText strokeWidth={1.9} /> },
];

const PLANS: readonly PricingPlanItem[] = [
  {
    id: "starter",
    name: "起步版",
    monthlyPrice: 29,
    yearlyPrice: 24,
    limits: [
      { label: "月访问量", value: "10k", icon: <Eye strokeWidth={1.6} /> },
      { label: "成员席位", value: "2", icon: <Users strokeWidth={1.6} /> },
      { label: "工作区数量", value: "1", icon: <Folder strokeWidth={1.6} /> },
    ],
    integrations: {
      cadence: "每小时",
      selectionNote: "可选 2 / 7 项",
      items: INTEGRATION_ICONS,
    },
    features: [
      { label: "无限数据看板", included: true },
      { label: "自定义访问域名", included: false },
      { label: "开放 API 接入", included: false },
      { label: "定时报表推送", included: true },
      { label: "单点登录（SSO）", included: false },
      { label: "专属上线辅导", included: false },
      { label: "邮件技术支持", included: true },
    ],
  },
  {
    id: "growth",
    name: "成长版",
    badge: "推荐",
    monthlyPrice: 99,
    yearlyPrice: 79,
    limits: [
      { label: "月访问量", value: "100k", icon: <Eye strokeWidth={1.6} /> },
      { label: "成员席位", value: "10", icon: <Users strokeWidth={1.6} /> },
      { label: "工作区数量", value: "3", icon: <Folder strokeWidth={1.6} /> },
    ],
    integrations: {
      cadence: "每 15 分钟",
      selectionNote: "可选 4 / 7 项",
      items: INTEGRATION_ICONS,
    },
    features: [
      { label: "无限数据看板", included: true },
      { label: "自定义访问域名", included: true },
      { label: "开放 API 接入", included: true },
      { label: "定时报表推送", included: true },
      { label: "单点登录（SSO）", included: false },
      { label: "专属上线辅导", included: false },
      { label: "在线客服 + 邮件支持", included: true },
    ],
  },
  {
    id: "scale",
    name: "规模版",
    monthlyPrice: 249,
    yearlyPrice: 199,
    limits: [
      { label: "月访问量", value: "1M", icon: <Eye strokeWidth={1.6} /> },
      { label: "成员席位", value: "不限", icon: <Users strokeWidth={1.6} /> },
      { label: "工作区数量", value: "10", icon: <Folder strokeWidth={1.6} /> },
    ],
    integrations: {
      cadence: "实时同步",
      selectionNote: "全部 7 / 7 项",
      items: INTEGRATION_ICONS,
    },
    features: [
      { label: "无限数据看板", included: true },
      { label: "自定义访问域名", included: true },
      { label: "开放 API 接入", included: true },
      { label: "定时报表推送", included: true },
      { label: "单点登录（SSO）", included: false },
      { label: "专属上线辅导", included: true },
      { label: "优先响应 + 专属群支持", included: true },
    ],
  },
];

export const PRICING_PLANS_SAMPLE_DATA: PricingPlansData = {
  title: "选择适合的方案",
  subtitle: "挑选契合团队阶段的方案，全部支持 14 天免费试用。",
  currency: "$",
  plans: PLANS,
};
