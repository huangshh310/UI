/**
 * TipsPanel 示例数据。正式组件不内置任何提示数据，这里的数据只服务于展示站示例。
 */
import type { TipsPanelItem } from "@matt-ui/ui";

export const ONBOARDING_TIPS: TipsPanelItem[] = [
  {
    id: "invite",
    title: "邀请你的团队",
    description: "在同一工作区协作处理项目，把反馈集中在一处。",
    actionLabel: "邀请",
  },
  {
    id: "search",
    title: "快速搜索",
    description: "按 ⌘K 跳转到任意页面、项目或设置。",
    actionLabel: "试一下",
  },
  {
    id: "digest",
    title: "每周摘要",
    description: "每周一早上收到上周变化的简短总结。",
    actionLabel: "开启",
  },
  {
    id: "slack",
    title: "连接 Slack",
    description: "当有需要你关注的事项时，把更新发到频道里。",
    actionLabel: "连接",
  },
  {
    id: "mobile",
    title: "移动端 App",
    description: "在路上也能查看运行状态并批准请求。",
    actionLabel: "下载 App",
  },
  {
    id: "plans",
    title: "准备好升级了吗",
    description: "无限席位、优先支持与更深度的用量分析。",
    actionLabel: "查看套餐",
    actionTone: "primary",
  },
];

/** 模拟后端返回的引导清单结构，字段命名由业务接口定义，由 adapter 转换为 TipsPanelItem[] */
export interface ChecklistApiResponse {
  items: {
    code: string;
    heading: string;
    copy: string;
    cta_text: string;
    primary?: boolean;
    completed?: boolean;
  }[];
}

export const CHECKLIST_API_RESPONSE: ChecklistApiResponse = {
  items: [
    {
      code: "api-key",
      heading: "Create an API key",
      copy: "Authenticate local scripts and CI jobs with scoped tokens.",
      cta_text: "Generate key",
      completed: true,
    },
    {
      code: "webhook",
      heading: "Configure webhooks",
      copy: "Receive signed event payloads when background runs settle.",
      cta_text: "Add endpoint",
    },
    {
      code: "billing",
      heading: "Set spend alerts",
      copy: "Get notified before monthly usage reaches your team limit.",
      cta_text: "Set alert",
      primary: true,
    },
  ],
};

export const toTipsPanelItems = (response: ChecklistApiResponse): TipsPanelItem[] =>
  response.items.map((item) => ({
    id: item.code,
    title: item.heading,
    description: item.copy,
    actionLabel: item.cta_text,
    actionTone: item.primary ? "primary" : "secondary",
    done: item.completed,
  }));
