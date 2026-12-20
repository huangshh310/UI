import type { ComponentDoc } from "./registry.types";

export const AUTONOMY_DIAL_DOC: ComponentDoc = {
  slug: "autonomy-dial",
  name: "AutonomyDial",
  category: "ai",
  registryName: "autonomy-dial",
  createdAt: "2026-12-13",
  description:
    "三档智能体自主度控制面板。操作列表由使用者提供并可经 adapter 从自有策略接口转换，切换档位时在「自主执行」与「先询问你」之间平滑滑移，并支持逐项锁定及加载 / 空 / 错误状态。",
  usage: `import { useState } from "react";
import {
  AutonomyDial,
  type AutonomyDialItem,
  type AutonomyLevel,
} from "@/components/ui/autonomy-dial";

interface PolicyResponse {
  rules: { code: string; title: string; scope?: string; impact: "low" | "medium" | "high" }[];
}

const toAutonomyItems = (res: PolicyResponse): AutonomyDialItem[] =>
  res.rules.map((r) => ({
    id: r.code,
    label: r.title,
    detail: r.scope,
    risk: r.impact === "high" ? "destructive" : r.impact === "medium" ? "risky" : "safe",
  }));

export function AgentPermissions({
  response,
  isLoading,
  error,
  refetch,
}: {
  response?: PolicyResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  const [level, setLevel] = useState<AutonomyLevel>(1);
  const [pinned, setPinned] = useState<string[]>(["billing.refund"]);
  return (
    <AutonomyDial
      title="销售助手"
      data={response}
      adapter={toAutonomyItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      level={level}
      onLevelChange={setLevel}
      pinned={pinned}
      onPinnedChange={setPinned}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三档权限与逐项锁定",
      description:
        "切换始终询问、风险时询问与全自动，观察操作项在两组间滑移；悬停或聚焦操作行可锁定为始终询问。",
      file: "autonomy-dial/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动列表区域的加载骨架、空态与带重试的错误态；标题栏与三档自主度选择器在各状态下保持可见。",
      file: "autonomy-dial/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有策略接口",
      description:
        "data 直接传入后端策略结构，经 adapter 转换为 AutonomyDialItem[]，并演示 labels 覆盖全部内部文案。",
      file: "autonomy-dial/adapter.tsx",
      directory: false,
    },
    {
      slug: "details",
      name: "带操作明细与窄屏适配",
      description: "每项附带影响范围说明，容器宽度低于 340px 时自动隐藏明细行并收紧档位按钮间距。",
      file: "autonomy-dial/details.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly AutonomyDialItem[] | TSource",
      defaultValue: "—",
      description: "智能体可执行的操作列表或自有接口原始数据；缺省或空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly AutonomyDialItem[]",
      defaultValue: "—",
      description: "将自有策略数据结构转换为 AutonomyDialItem[]；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有操作项为 success，空数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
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
    {
      name: "level",
      type: "0 | 1 | 2",
      defaultValue: "—",
      description: "受控的自主度档位：0 始终询问、1 风险时询问、2 全自动。",
    },
    {
      name: "defaultLevel",
      type: "0 | 1 | 2",
      defaultValue: "1",
      description: "非受控模式的初始自主度档位。",
    },
    {
      name: "pinned",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的锁定为始终询问的操作 id 列表。",
    },
    {
      name: "defaultPinned",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控模式的初始锁定操作 id 列表。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "卡片标题。",
    },
    {
      name: "subtitle",
      type: "ReactNode",
      defaultValue: "labels.subtitle",
      description: "卡片副标题；传入 null 或空串可隐藏。",
    },
    {
      name: "labels",
      type: "Partial<AutonomyDialLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖档位文案、分组标题、风险徽章、锁定无障碍文案及数据状态文案。",
    },
    {
      name: "onLevelChange",
      type: "(level: AutonomyLevel) => void",
      defaultValue: "—",
      description: "切换自主度档位时的回调。",
    },
    {
      name: "onPinnedChange",
      type: "(pinned: string[]) => void",
      defaultValue: "—",
      description: "锁定或解锁操作项时的回调。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "三档切换使用 fieldset + radio 组合，支持方向键、Home 与 End 键切换档位，并通过 aria-describedby 关联当前档位说明。",
    "「自主执行」与「先询问你」为带标题的语义区块，每项锁定按钮通过 aria-pressed 与完整操作名称标识状态；加载态标记 aria-busy，错误态使用 role=alert。",
    "每次档位切换或锁状态变更通过 aria-live='polite' 实时播报两组数量。",
    "触屏设备（hover: none）下锁定按钮保持可见并增大行高；尊重 prefers-reduced-motion 关闭滑移与滚动动画。",
  ],
};
