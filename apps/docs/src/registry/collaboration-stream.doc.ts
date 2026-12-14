import { CollaborationStreamBasic } from "@/demos/collaboration-stream/basic";
import type { ComponentDoc } from "./registry.types";
export const COLLABORATION_STREAM_DOC: ComponentDoc = {
  slug: "collaboration-stream",
  name: "CollaborationStream",
  category: "ai",
  registryName: "collaboration-stream",
  createdAt: "2026-12-14",
  description:
    "在同一条对话中查看智能体之间的提问、交接和附件。筛选参与者以追踪任务，或直接回复需要你确认的问题。",
  dependencies: ["@base-ui/react", "clsx", "tailwind-merge", "lucide-react"],
  usage: `import { CollaborationStream, type StreamMessage } from "@/components/ui/collaboration-stream";

const agents = [{ id: "writer", name: "文案编辑" }];
const messages: StreamMessage[] = [
  { id: "brief", from: "you", to: "writer", kind: "ask", text: "请更新定价页。" },
  { id: "price", from: "writer", to: "you", kind: "question", text: "团队版每席多少钱？" },
];

export function Demo() {
  return <CollaborationStream agents={agents} messages={messages} live onSend={console.log} />;
}`,
  specimens: [
    {
      slug: "collaboration-stream-basic",
      name: "定价页协作",
      description:
        "点击研究员的消息查看检索明细，打开表格核对示例价格。查看完整对话后可回复开发者，或输入 @ 指定收件人。",
      file: "collaboration-stream/basic.tsx",
      Demo: CollaborationStreamBasic,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly StreamAgent[]",
      defaultValue: "必填",
      description:
        "成员提供唯一的 id 和 name，可附带 model 或自定义 avatar。you 和 all 分别代表本人和所有人。",
    },
    {
      name: "messages",
      type: "readonly StreamMessage[]",
      defaultValue: "必填",
      description:
        "按时间排序，提供 id、from、to、kind、text，可传 at、replyTo、typing、attachments 和 details。kind 支持 ask、reply、handoff、share、question、spawn。",
    },
    {
      name: "attachments / details",
      type: "readonly StreamAttachment[] / StreamDetails",
      defaultValue: "无",
      description:
        "消息的附件提供 label、kind、meta 和 preview，文件夹和表格可按名称推断。详情用 facts 和 items 展示指标和条目。",
    },
    {
      name: "live / maxHeight",
      type: "boolean / number",
      defaultValue: "false / 520",
      description:
        "实时模式在底部跟随最新消息，向上滚动后显示未读数。高度以像素计，有输入框时固定消息区高度。",
    },
    {
      name: "selected / onSelectedChange",
      type: "string | null / (id) => void",
      defaultValue: "非受控",
      description: "选中消息时展开详情，其他消息淡化。传入 null 清空选择。",
    },
    {
      name: "focusAgent / onFocusAgentChange",
      type: "string | null / (id) => void",
      defaultValue: "非受控",
      description: "筛选发送或接收消息的成员，保留上下文。",
    },
    {
      name: "onSend / placeholder",
      type: "(value: StreamSend) => void / string",
      defaultValue: "只读",
      description:
        "传入 onSend 后显示输入框。回调返回 text、收件人数组 to 及可选的 replyTo。调用方负责追加消息。",
    },
    {
      name: "logos",
      type: "Record<string, ReactNode>",
      defaultValue: "无",
      description: "按名称在消息正文中插入图标。",
    },
    {
      name: "task / title",
      type: "string / string",
      defaultValue: "无 / 智能体对话",
      description: "共同构成对话和成员筛选工具栏的无障碍名称。",
    },
  ],
  accessibility: [
    "左右键切换参与者，上下键切换消息，Home 和 End 跳到首尾。Enter 或空格展开详情，Esc 清除选中状态。",
    "输入 @ 后用上下键选择成员，Tab 或 Enter 补全。Enter 发送，Shift+Enter 换行。按 Esc 关闭候选或取消回复。",
    "附件使用模态对话框，关闭后焦点回到触发按钮。实时消息通过 log 播报。",
  ],
};
