"use client";

/**
 * 示例：TipsPanel 以三列网格展示六条上手提示。
 * 点击每条提示的动作后原地转为完成态，标题区计数逐位滚动 +1，全部完成时出现绿色徽章。
 */
import { TipsPanel } from "@matt-ui/ui";
import type { TipsPanelItem } from "@matt-ui/ui";

const TIPS: TipsPanelItem[] = [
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

export default function TipsPanelBasicDemo() {
  return <TipsPanel className="w-full max-w-2xl" title="小提示" tips={TIPS} />;
}
