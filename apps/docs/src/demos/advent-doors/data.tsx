/**
 * AdventDoors 示例数据：门的编号、惊喜内容与插图。正式组件不内置任何礼品数据。
 */
import type { AdventDoorItem } from "@matt-ui/ui/catalog";
import { Candy, Cookie, Gift, Mail, Snowflake, Star, TreePine } from "lucide-react";

export const ADVENT_TODAY = 5;

export const ADVENT_DOORS: AdventDoorItem[] = [
  { day: 1, label: "热可可", icon: <Cookie /> },
  { day: 2, label: "闪光贴纸", icon: <Star /> },
  { day: 3, label: "三颗橘子", icon: <Candy /> },
  { day: 4, label: "羊毛手套", icon: <Snowflake /> },
  { day: 5, label: "一盒饼干", icon: <Cookie /> },
  { day: 6, label: "雪人挂件", icon: <Snowflake /> },
  { day: 7, label: "香薰蜡烛", icon: <Star /> },
  { day: 8, label: "明信片", icon: <Mail /> },
  { day: 9, label: "一双袜子", icon: <Gift /> },
  { day: 10, label: "拐杖糖", icon: <Candy /> },
  { day: 11, label: "小圣诞树", icon: <TreePine /> },
  { day: 12, label: "礼物盒", icon: <Gift /> },
];

/** 模拟活动后端的原始结构，由 adapter 转换为 AdventDoorItem[] */
export interface CampaignResponse {
  rewards: { unlock_day: number; title: string }[];
}

export const CAMPAIGN_RESPONSE: CampaignResponse = {
  rewards: [
    { unlock_day: 1, title: "9 折券" },
    { unlock_day: 2, title: "免运费" },
    { unlock_day: 3, title: "积分 ×2" },
    { unlock_day: 4, title: "抽奖机会" },
    { unlock_day: 5, title: "会员体验" },
    { unlock_day: 6, title: "神秘礼包" },
  ],
};

export const toAdventDoors = (response: CampaignResponse): AdventDoorItem[] =>
  response.rewards.map((reward) => ({ day: reward.unlock_day, label: reward.title }));
