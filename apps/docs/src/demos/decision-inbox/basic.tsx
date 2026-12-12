"use client";

/**
 * 示例：DecisionInbox 集中处理两个等待拍板的智能体请求。
 * 点击快捷答案后原地闪现绿色确认，整行折叠收起，全部答完进入空态。
 */
import { DecisionInbox } from "@matt-ui/ui";
import type { DecisionInboxItem } from "@matt-ui/ui";

const DECISIONS: DecisionInboxItem[] = [
  {
    id: "onboarding",
    question: "把新新手引导推送给全部用户？",
    agent: "增长助手",
    ago: "2 分钟前",
    context: "实验组激活率 +8% · 两周数据",
    options: [
      { id: "rollout", label: "全量上线", tone: "primary" },
      { id: "keep", label: "继续观察" },
    ],
  },
  {
    id: "figma",
    question: "为设计团队续费 Figma？",
    agent: "财务助手",
    ago: "12 分钟前",
    context: "12 席 · $1,800 / 年 · 5 天后续费",
    allowCustom: true,
    options: [
      { id: "renew", label: "续费", tone: "primary" },
      { id: "adjust", label: "调整席位" },
    ],
  },
  {
    id: "deploy",
    question: "将搜索服务部署到 us-east-2？",
    agent: "部署助手",
    ago: "26 分钟前",
    context: "预发压测通过 · 月成本 +$186",
    options: [
      { id: "ship", label: "确认部署", tone: "primary" },
      { id: "later", label: "排到今晚窗口" },
    ],
  },
];

export default function DecisionInboxBasicDemo() {
  return <DecisionInbox className="max-w-xl" decisions={DECISIONS} />;
}
