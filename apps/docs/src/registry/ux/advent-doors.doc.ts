import type { ComponentDoc } from "../registry.types";

export const ADVENT_DOORS_DOC: ComponentDoc = {
  slug: "advent-doors",
  name: "Advent Doors",
  description:
    "数据驱动的倒数日历：门的编号、惊喜内容、插图与配色由使用者提供，编号不大于 today 的门可推开，未到日期的门抖动提示，开启状态支持受控与非受控。",
  category: "motion",
  kind: "block",
  registryName: "advent-doors",
  usage: `import { AdventDoors, type AdventDoorItem } from "@/components/ui/advent-doors";

// 活动后端返回的原始结构
interface CampaignResponse {
  rewards: { unlock_day: number; title: string }[];
}

const toDoors = (res: CampaignResponse): AdventDoorItem[] =>
  res.rewards.map((reward) => ({ day: reward.unlock_day, label: reward.title }));

export function RewardsCalendar({ response, today, claimed, onClaim, isLoading, error, refetch }: {
  response?: CampaignResponse;
  today: number;
  claimed: number[];
  onClaim: (day: number) => void;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AdventDoors
      title="每日奖励"
      data={response}
      adapter={toDoors}
      today={today}
      opened={claimed}
      onOpen={(door) => onClaim(door.day)}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
    />
  );
}`,
  createdAt: "2026-12-06",
  specimens: [
    {
      slug: "advent-doors-basic",
      name: "受控开启与事件",
      description: "opened 受控；onOpen 与 onLockedClick 只回调，领取、提示等业务由使用者实现。",
      file: "advent-doors/basic.tsx",
    },
    {
      slug: "advent-doors-states",
      name: "数据状态",
      description: "status 驱动加载骨架、空态与带重试的错误态，标题栏保持可见。",
      file: "advent-doors/states.tsx",
    },
    {
      slug: "advent-doors-adapter",
      name: "Adapter 与文案覆盖",
      description:
        "data 传入活动后端原始结构，adapter 转换为 AdventDoorItem[]，并以 labels 切换为英文文案。",
      file: "advent-doors/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AdventDoorItem[] | TSource",
      defaultValue: "—",
      description: "门列表：day、label，可选 icon、color；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AdventDoorItem[]",
      defaultValue: "—",
      description: "把自有数据结构转换为门列表。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的信息。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    { name: "title", type: "ReactNode", defaultValue: '"倒数日历"', description: "卡片标题。" },
    {
      name: "today",
      type: "number",
      defaultValue: "全部可开启",
      description: "当前日期编号，编号大于它的门保持上锁。",
    },
    { name: "opened", type: "number[]", defaultValue: "—", description: "受控的已开启编号。" },
    {
      name: "defaultOpened",
      type: "number[]",
      defaultValue: "[]",
      description: "非受控的初始已开启编号。",
    },
    { name: "columns", type: "3 | 4 | 6", defaultValue: "4", description: "每行门数。" },
    {
      name: "palette",
      type: "readonly AdventDoorColor[]",
      defaultValue: "语义色 Token",
      description: "门未指定 color 时依次使用的背景与文字配色。",
    },
    { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "尺寸。" },
    {
      name: "labels",
      type: "Partial<AdventDoorsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖剩余计数、上锁提示、门的无障碍名称与状态文案。",
    },
    {
      name: "onOpenedChange",
      type: "(opened: number[]) => void",
      defaultValue: "—",
      description: "开启集合变化时触发。",
    },
    {
      name: "onOpen",
      type: "(door: AdventDoorItem) => void",
      defaultValue: "—",
      description: "开启一扇门时触发。",
    },
    {
      name: "onLockedClick",
      type: "(door: AdventDoorItem, daysLeft: number) => void",
      defaultValue: "—",
      description: "点击上锁的门时触发。",
    },
    { name: "onRetry", type: "() => void", defaultValue: "—", description: "错误态重试。" },
  ],
  accessibility: [
    "每扇门是原生 button，无障碍名称包含编号与状态（未到日期 / 可以打开 / 已打开），可开启的门带 aria-expanded。",
    "开启与上锁提示经 aria-live 区域播报；门内内容在开启前对读屏隐藏。",
    "雪花与门的转动动效遵循 prefers-reduced-motion；门面配色成对使用语义色与前景色 Token。",
  ],
};
