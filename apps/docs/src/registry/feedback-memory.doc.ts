import { FeedbackMemoryBasic } from "@/demos/feedback-memory/basic";
import type { ComponentDoc } from "./registry.types";

export const FEEDBACK_MEMORY_DOC: ComponentDoc = {
  slug: "feedback-memory",
  name: "Feedback Memory",
  description:
    "把反馈连到智能体学到的规则。查看哪些意见促成了同一条规则、规则用过几次，再决定是否保留新建议。",
  category: "ai",
  registryName: "feedback-memory",
  dependencies: ["lucide-react"],
  usage: `import { FeedbackMemory, type MemoryFeedback, type MemoryRule } from "@/components/ui/feedback-memory";

const feedback: MemoryFeedback[] = [
  { id: "a", text: "请直接称呼客户的名字", author: "小林", at: "周一", rule: "tone" },
  { id: "b", text: "邮件太长，保留重点就好", author: "阿澄", at: "今天", rule: "brief" },
  { id: "c", text: "第一段先写处理结果", at: "刚刚" },
];
const rules: MemoryRule[] = [
  { id: "tone", text: "用客户名字问好", topic: "称呼", used: 12 },
  { id: "brief", text: "将回复限制在三句话内", topic: "长度", state: "new" },
];

export function Demo() {
  return <FeedbackMemory feedback={feedback} rules={rules} />;
}`,
  createdAt: "2026-12-15",
  specimens: [
    {
      slug: "basic",
      name: "从客服反馈到写作规则",
      description:
        "两条关于篇幅的意见先后汇入同一条新规则。按 Keep 保留，或按 Forget 取消采纳并保留原始反馈。操作后可重新演示。",
      file: "feedback-memory/basic.tsx",
      Demo: FeedbackMemoryBasic,
    },
  ],
  api: [
    {
      name: "feedback",
      type: "MemoryFeedback[]",
      defaultValue: "必填",
      description:
        "按时间从早到晚排列。每条包含唯一 id 和 text，可带 author、source（label 与可选 icon）、at。rule 指向规则 ID，未提供时表示仍在学习。",
    },
    {
      name: "rules",
      type: "MemoryRule[]",
      defaultValue: "必填",
      description:
        "每条包含唯一 id、text，可带 topic、color、used 和 state。new 表示待审核，kept 或省略表示已保留。",
    },
    {
      name: "onKeep / onForget",
      type: "(id: string) => void",
      defaultValue: "—",
      description:
        "分别控制保留与忘记。传入时由调用方更新 rules，未传时由组件处理。移除规则后仍指向该 ID 的反馈会显示删除线。",
    },
    {
      name: "agent",
      type: "{ id: string; name: string; color?: string }",
      defaultValue: "Writer",
      description: "智能体名称和像素标记，id 决定标记的形状。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "8",
      description: "展示最近几条反馈。更早的反馈只显示数量，仍计入规则的反馈总数。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "Feedback memory",
      description: "辅助技术读取的区域名称，不额外显示标题行。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根元素的附加类名。" },
  ],
  accessibility: [
    "Tab 聚焦待审核规则的 Keep 和 Forget，按 Enter 或空格执行。",
    "读屏软件可逐条读取反馈去向、学习状态、规则依据和使用次数。装饰性连线、像素图案和强度条不参与朗读。",
    "容器窄于 560px 时规则置顶，隐藏连线。开启减少动态效果后示例直接展示待审核状态。",
  ],
};
