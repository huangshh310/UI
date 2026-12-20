import type { AiThread, AiWorkspaceModel } from "@matt-ui/ui";

export const WORKSPACE_MODELS: AiWorkspaceModel[] = [
  { id: "matt-pro", label: "Matt Pro" },
  { id: "matt-flash", label: "Matt Flash" },
  { id: "matt-reasoner", label: "Matt Reasoner" },
];

export const WORKSPACE_SUGGESTIONS = [
  "检查浅色与深色对比度",
  "生成组件 Registry 清单",
  "审查表单键盘焦点顺序",
];

export const WORKSPACE_THREADS: AiThread[] = [
  {
    id: "t1",
    title: "设计系统 Token 巡检",
    updatedAt: "刚刚",
    messages: [
      {
        id: "m1",
        role: "user",
        content: "帮我核对新组件在浅色和深色主题下的边框与文字对比度。",
        timestamp: "10:12",
      },
      {
        id: "m2",
        role: "assistant",
        content:
          "已核对：信号色 bg-signal 配 text-signal-foreground 在双主题下达到 4.95:1，1px 发丝边框采用 --ui-border，无重边框残留。",
        timestamp: "10:12",
      },
    ],
  },
  {
    id: "t2",
    title: "Registry 分发检查",
    updatedAt: "15 分钟前",
    messages: [
      {
        id: "m3",
        role: "assistant",
        content: "全部 71 个 Registry 条目已生成并通过独立 Vite 消费方构建验证。",
        timestamp: "09:56",
      },
    ],
  },
];

export const REVIEW_THREADS: AiThread[] = [
  {
    id: "r1",
    title: "PR #142 无障碍审查",
    updatedAt: "2 分钟前",
    messages: [
      {
        id: "rm1",
        role: "user",
        content: "检查悬浮 Sheet 在深色模式下的背景对比度与键盘 Escape 返回焦点。",
        timestamp: "14:20",
      },
      {
        id: "rm2",
        role: "assistant",
        content:
          "已确认：Sheet 抽屉支持背景滚动锁定与关闭后焦点还原，四周圆角与 1px 细边框均符合规范。",
        timestamp: "14:20",
      },
    ],
  },
];

/** 后端会话接口的原始结构（字段命名由后端决定） */
export interface ConversationResponse {
  conversations: {
    conversation_id: string;
    subject: string;
    last_active: string;
    turns: { turn_id: string; speaker: "human" | "ai"; text: string; at: string }[];
  }[];
}

export const CONVERSATION_RESPONSE: ConversationResponse = {
  conversations: [
    {
      conversation_id: "c-81",
      subject: "Release notes draft",
      last_active: "2026-12-20T09:30:00Z",
      turns: [
        {
          turn_id: "1",
          speaker: "human",
          text: "Summarize this week's merged PRs.",
          at: "2026-12-20T09:29:00Z",
        },
        {
          turn_id: "2",
          speaker: "ai",
          text: "12 PRs merged: 5 features, 6 fixes and 1 docs update.",
          at: "2026-12-20T09:30:00Z",
        },
      ],
    },
  ],
};

const formatTime = (iso: string) => iso.slice(11, 16);

export const toThreads = (response: ConversationResponse): AiThread[] =>
  response.conversations.map((item) => ({
    id: item.conversation_id,
    title: item.subject,
    updatedAt: formatTime(item.last_active),
    messages: item.turns.map((turn) => ({
      id: turn.turn_id,
      role: turn.speaker === "human" ? "user" : "assistant",
      content: turn.text,
      timestamp: formatTime(turn.at),
    })),
  }));
