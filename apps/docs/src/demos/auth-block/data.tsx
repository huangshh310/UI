import type { AuthShowcaseMetric, AuthSsoProvider } from "@matt-ui/ui";
import { Fingerprint, Globe } from "lucide-react";

export const DEMO_SSO_PROVIDERS: AuthSsoProvider[] = [
  { id: "passkey", label: "Passkey 通行密钥", icon: <Fingerprint className="size-3.5" /> },
  { id: "saml", label: "企业 SAML SSO", icon: <Globe className="size-3.5" /> },
];

export const SPLIT_SHOWCASE_METRICS: AuthShowcaseMetric[] = [
  { value: "99.98%", label: "边缘 Registry 可用率" },
  { value: "WCAG AA", label: "双主题对比度门禁" },
];

export const SPLIT_BRAND_DATA = {
  brandName: "Studio Cloud",
  showcaseBadge: "Studio Cloud Design Platform",
  showcaseTitle: "统一设计 Token、无障碍组件与团队 Registry",
  tagline: "单点登录即刻同步私有组件清单、双主题对比度巡检与多环境发布流水线。",
  complianceNote: "支持 SAML 2.0 / OIDC 企业身份联盟",
} as const;
