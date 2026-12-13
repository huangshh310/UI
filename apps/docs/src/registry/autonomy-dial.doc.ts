import { AutonomyDialBasic } from "@/demos/autonomy-dial/basic";
import { AutonomyDialDetails } from "@/demos/autonomy-dial/details";
import type { ComponentDoc } from "./registry.types";

export const AUTONOMY_DIAL_DOC: ComponentDoc = {
  slug: "autonomy-dial",
  name: "AutonomyDial",
  category: "ai",
  registryName: "autonomy-dial",
  createdAt: "2026-12-13",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "三档智能体自主度控制面板。切换档位时，操作在「自主执行」与「先询问你」之间平滑滑移，并支持逐项锁定为始终询问。",
  usage: `import { useState } from "react";
import { AutonomyDial, type AgentAction, type AutonomyLevel } from "@/components/ui/autonomy-dial";

const actions: AgentAction[] = [
  { id: "read", label: "读取文件与文档", detail: "云盘 · 知识库", risk: "safe" },
  { id: "draft", label: "起草跟进邮件", risk: "safe" },
  { id: "send", label: "发送客户邮件", detail: "面向外部客户", risk: "risky" },
  { id: "delete", label: "删除文件", risk: "destructive" },
  { id: "spend", label: "发起付款", detail: "单笔上限 ¥3,500", risk: "destructive" },
];

export function AgentPermissions() {
  const [level, setLevel] = useState<AutonomyLevel>(1);
  const [pinned, setPinned] = useState(["spend"]);
  return (
    <AutonomyDial
      title="销售助手"
      actions={actions}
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
      Demo: AutonomyDialBasic,
    },
    {
      slug: "details",
      name: "带操作明细与窄屏适配",
      description: "每项附带影响范围说明，容器宽度低于 340px 时自动隐藏明细行并收紧档位按钮间距。",
      file: "autonomy-dial/details.tsx",
      Demo: AutonomyDialDetails,
      directory: false,
    },
  ],
  api: [
    {
      name: "actions",
      type: "readonly AgentAction[]",
      defaultValue: "必填",
      description: "智能体可执行的操作列表，包含 id、label、detail、risk 与可选 icon。",
    },
    {
      name: "level / defaultLevel",
      type: "0 | 1 | 2",
      defaultValue: "1",
      description: "自主度档位：0 始终询问、1 风险时询问（安全项自动执行）、2 全自动。",
    },
    {
      name: "onLevelChange",
      type: "(level: AutonomyLevel) => void",
      defaultValue: "-",
      description: "切换自主度档位时的回调。",
    },
    {
      name: "pinned / defaultPinned",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "锁定为始终询问的操作 id 列表，即使切至全自动也不会自动执行。",
    },
    {
      name: "onPinnedChange",
      type: "(pinned: string[]) => void",
      defaultValue: "-",
      description: "锁定或解锁操作项时的回调。",
    },
    {
      name: "title / subtitle",
      type: "string",
      defaultValue: '"智能体权限" / "可在不询问的情况下执行的操作"',
      description: "卡片标题与副标题。",
    },
  ],
  accessibility: [
    "三档切换使用 radiogroup 与 roving tabIndex，支持方向键、Home 与 End 键切换档位，并通过 aria-describedby 关联当前档位说明。",
    "「自主执行」与「先询问你」为带标题的语义区块，每项锁定按钮通过 aria-pressed 与完整操作名称标识状态。",
    "每次档位切换或锁状态变更通过 aria-live='polite' 实时播报两组数量。",
    "触屏设备（hover: none）下锁定按钮保持可见并增大行高；尊重 prefers-reduced-motion 关闭滑移与滚动动画。",
  ],
};
