/**
 * FeedbackMemory 示例数据。正式组件不内置任何反馈或规则，这里的数据只服务于展示站示例。
 */
import type {
  FeedbackMemoryAgent,
  FeedbackMemoryData,
  MemoryFeedback,
  MemoryRule,
} from "@matt-ui/ui";
import Notion from "@lobehub/icons/es/Notion";
import { IntercomLogo, SlackLogo } from "@/demos/agent-mailroom/logos";

export const WRITER_AGENT: FeedbackMemoryAgent = { id: "writer", name: "Writer" };

const inbox = { label: "Intercom", icon: <IntercomLogo /> };
const support = { label: "#support", icon: <SlackLogo /> };

export const FEEDBACK_HISTORY: MemoryFeedback[] = [
  {
    id: "hello",
    text: "Use her name, not ‘Dear customer’",
    author: "Maya Chen",
    source: inbox,
    at: "Mon",
    rule: "greeting",
  },
  {
    id: "refund",
    text: "Don't promise a refund date",
    author: "Jonas Weber",
    source: inbox,
    at: "Tue",
    rule: "refunds",
  },
  {
    id: "names",
    text: "Again ‘Dear customer’ – use names",
    author: "Priya Raman",
    source: support,
    at: "Wed",
    rule: "greeting",
  },
];

export const SHORT_FEEDBACK: MemoryFeedback = {
  id: "brief",
  text: "Way too long, nobody reads this",
  author: "Maya Chen",
  source: support,
  at: "2h",
};

export const MOBILE_FEEDBACK: MemoryFeedback = {
  id: "phone",
  text: "Replies should fit on a phone screen",
  author: "Jonas Weber",
  source: { label: "Tone guide", icon: <Notion size={12} /> },
  at: "now",
};

export const LEARNED_RULES: MemoryRule[] = [
  { id: "greeting", text: "Greet customers by first name", topic: "Tone", used: 41 },
  { id: "refunds", text: "Never promise refund dates", topic: "Refunds", used: 12 },
];

export const SUGGESTED_RULE: MemoryRule = {
  id: "length",
  text: "Keep replies under 120 words",
  topic: "Length",
  state: "new",
};

/** 全部反馈汇入规则、新规则待审核时的快照 */
export const PENDING_MEMORY: FeedbackMemoryData = {
  feedback: [
    ...FEEDBACK_HISTORY,
    { ...SHORT_FEEDBACK, rule: "length" },
    { ...MOBILE_FEEDBACK, rule: "length" },
  ],
  rules: [...LEARNED_RULES, SUGGESTED_RULE],
};

/** 模拟业务后端返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface MemoryApiResponse {
  corrections: { uuid: string; comment: string; reviewer: string; lesson_id: string | null }[];
  lessons: {
    uuid: string;
    instruction: string;
    category: string;
    applied: number;
    approved: boolean;
  }[];
}

export const MEMORY_API_RESPONSE: MemoryApiResponse = {
  corrections: [
    { uuid: "c1", comment: "请直接称呼客户的名字", reviewer: "小林", lesson_id: "l1" },
    { uuid: "c2", comment: "邮件太长，保留重点就好", reviewer: "阿澄", lesson_id: "l2" },
    { uuid: "c3", comment: "第一段先写处理结果", reviewer: "小林", lesson_id: null },
  ],
  lessons: [
    { uuid: "l1", instruction: "用客户名字问好", category: "称呼", applied: 12, approved: true },
    {
      uuid: "l2",
      instruction: "将回复限制在三句话内",
      category: "长度",
      applied: 0,
      approved: false,
    },
  ],
};

export const toFeedbackMemory = (response: MemoryApiResponse): FeedbackMemoryData => ({
  feedback: response.corrections.map((row) => ({
    id: row.uuid,
    text: row.comment,
    author: row.reviewer,
    rule: row.lesson_id ?? undefined,
  })),
  rules: response.lessons.map((row) => ({
    id: row.uuid,
    text: row.instruction,
    topic: row.category,
    used: row.applied,
    state: row.approved ? "kept" : "new",
  })),
});
