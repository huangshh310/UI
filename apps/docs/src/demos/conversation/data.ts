/**
 * Conversation 示例数据。Conversation 是滚动容器原语，不内置任何对话内容；
 * 这里的消息、快捷追问与模拟回复只服务于展示站示例。
 */
import { AtSign, Code2, Cpu, FileText, GitBranch, Globe, Terminal } from "lucide-react";

export interface DemoTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
}

export const STREAM_INTRO_TURNS: DemoTurn[] = [
  { id: "t1", role: "user", text: "想在家冲一杯风味干净的浅烘耶加雪菲，手冲参数怎么定？" },
  {
    id: "t2",
    role: "assistant",
    text: "建议粉水比 1:15（15g 粉配 225ml 水），水温控制在 91°C。先注水 30ml 闷蒸 30 秒，再分两段中心慢注，总萃取时长约 2 分 10 秒。",
  },
  { id: "t3", role: "user", text: "如果喝起来尾段偏涩，通常先调哪一个变量？" },
  {
    id: "t4",
    role: "assistant",
    text: "优先把研磨度调粗 1–2 格，其次把水温降到 89°C。尾段发涩多半来自细粉过萃或末段水位下降过慢，第二段注水高度保持在粉层上方 3cm 会更顺滑。",
  },
];

export const STREAM_FOLLOWUP_TIP =
  "顺便补一个小技巧：冲煮完成后轻晃分享壶 3 秒让上下层浓度融合，温度微降到 60°C 左右时，柑橘与白花香气的层次会更立体。";

export const STREAM_QUICK_PROMPTS = [
  "冰手冲比例怎么调？",
  "换法兰绒滤布呢？",
  "水质 TDS 建议多少？",
];

export const STREAM_REPLIES: Record<string, string> = {
  "冰手冲比例怎么调？":
    "冰手冲推荐日式急冷法：15g 粉、下壶先放 90g 冰块，热水用 135ml（92°C）分三段慢注。热萃部分浓度更高，融冰后香气清亮且甜感集中。",
  "换法兰绒滤布呢？":
    "法兰绒流速慢、油脂保留多，建议研磨度再调粗半格，水温降到 88°C，总萃取控制在 2 分 30 秒以内，口感会像奶油一样圆润。",
  "水质 TDS 建议多少？":
    "浅烘花果调最适合 TDS 60–90ppm 的软水。矿物质过高会压住柑橘酸质，用过滤水或低钠矿泉水就能明显提升干净度。",
};

export interface AgentTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
}
export type ModeKey = "thinking" | "webSearch" | "attached";
export type AgentModes = Record<ModeKey, boolean>;

export const AGENT_STARTERS = [
  ["审查组件代码", "帮我审查 conversation.tsx 的滚动状态机", Code2],
  ["拆解重构计划", "把流式对话容器拆成原语与组合两层", GitBranch],
  ["排查构建报错", "flex-col 里设 h-72 为什么不滚动？", Terminal],
  ["生成单测规约", "为贴底追踪与未读计数列 3 条断言", FileText],
] as const;

export const AGENT_REPLIES: Record<string, string> = {
  "帮我审查 conversation.tsx 的滚动状态机":
    '已完成审查：MutationObserver 与 ResizeObserver 已覆盖流式撑高与缩放，ConversationContent 声明 role="log" 并同步播报未读数。',
  把流式对话容器拆成原语与组合两层:
    "建议分三步：原语层专注滚动锚定与头尾插槽，组合层按需拼装 Message 与输入器，最后补齐双主题对比度与键盘回归用例。",
  "flex-col 里设 h-72 为什么不滚动？":
    "常见根因：子容器自带 flex-1 覆盖显式 height，或缺少 min-h-0 被内容撑开。移除默认 flex-1 并保留 min-h-0 overflow-y-auto 即可。",
  "为贴底追踪与未读计数列 3 条断言":
    "建议覆盖：初始贴底隐藏回底按钮与底边遮罩；上滚后触发 onAtBottomChange(false) 并浮现未读计数；点击按钮平滑归位并清零。",
};

export const AGENT_MODES = [
  ["thinking", "深度思考", Cpu],
  ["webSearch", "联网检索", Globe],
  ["attached", "conversation.tsx", AtSign],
] as const;

export const SEED_MESSAGES = [
  { id: "v1", role: "user" as const, text: "可以把回到底部按钮做成更轻量的圆形悬浮箭头吗？" },
  {
    id: "v2",
    role: "assistant" as const,
    text: '将 ConversationScrollButton 设置为 variant="icon" 即可切换为极简圆形悬浮按钮，并自动在右上角挂载主色未读角标。',
  },
  { id: "v3", role: "user" as const, text: "上滚浏览旧消息时收到新回复，如何一眼察觉？" },
  {
    id: "v4",
    role: "assistant" as const,
    text: "离开底部期间的新消息会实时累计到 unreadCount，右上角角标自动更新；点击圆形按钮即可平滑归位并清零未读。",
  },
];

export const EXTRA_UPDATES = [
  "新增提示：点击圆形按钮会平滑滚动至最新一条回复，并自动清空未读计数。",
  "也可以结合 unreadCount 受控属性，在后台流式到达新消息时实时刷新右上角数字角标。",
];
