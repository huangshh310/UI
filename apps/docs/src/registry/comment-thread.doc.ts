import CommentThreadBasicDemo from "@/demos/comment-thread/basic";
import CommentThreadCollaborationDemo from "@/demos/comment-thread/collaboration";
import type { ComponentDoc } from "./registry.types";

export const COMMENT_THREAD_DOC: ComponentDoc = {
  slug: "comment-thread",
  name: "Comment Thread",
  description:
    "在评论浮窗中向助理发出指令、展开执行明细并继续追问。支持引用回复、表情回应和标记解决。",
  category: "ai",
  registryName: "comment-thread",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { CommentThread } from "@/components/ui/comment-thread";

export function Example() {
  return (
    <CommentThread
      assistant={{ name: "Atlas", kind: "agent" }}
      initialMessages={[
        {
          id: "m1",
          author: { name: "林娜", kind: "user" },
          body: "\`/edit\` 把定价页的 customers 改成 members。",
        },
        {
          id: "m2",
          author: { name: "Atlas", kind: "agent" },
          body: null,
          status: "done",
          statusLabel: "编辑已完成",
          details: ["pricing.tsx:24  customers → members"],
        },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "查看编辑结果",
      description:
        "点击「编辑已完成」查看三项改动，或在底部追问页脚的处理方式。示例模拟助理回复，关闭后重新打开仍可继续编辑草稿。",
      file: "comment-thread/basic.tsx",
      Demo: CommentThreadBasicDemo,
    },
    {
      slug: "collaboration",
      directory: false,
      name: "多人讨论",
      description:
        "悬停或用键盘聚焦某条消息即可引用回复。点击表情回应，讨论结束后可在右上角标记解决。",
      file: "comment-thread/collaboration.tsx",
      Demo: CommentThreadCollaborationDemo,
    },
  ],
  api: [
    {
      name: "messages / initialMessages",
      type: "CommentThreadMessage[] / CommentThreadMessage[]",
      defaultValue: "—",
      description:
        "受控消息列表与非受控初始消息。非受控模式会本地追加用户回复与 onReply 返回的智能体回复；受控模式由消费方更新数组。",
    },
    {
      name: "currentUser / assistant",
      type: "CommentThreadAuthor / CommentThreadAuthor",
      defaultValue: '{ name: "你" } / —',
      description:
        "当前回复者与智能体。assistant 提供后输入框占位提示 @提及，等待回复时显示输入中状态。",
    },
    {
      name: "title / replyPlaceholder",
      type: "ReactNode / string",
      defaultValue: '"评论" / 按 assistant 生成',
      description: "浮窗标题与输入框占位文案。",
    },
    {
      name: "onReply",
      type: "(body, quote) => CommentThreadMessage | Promise<CommentThreadMessage | void> | void",
      defaultValue: "—",
      description:
        "提交回复时触发，第二个参数为引用摘要或 null；返回消息或 Promise 时在非受控模式追加为智能体回复。",
    },
    {
      name: "onReact",
      type: "(messageId, emoji, active) => void",
      defaultValue: "—",
      description: "切换表情回应时触发，active 为切换后的状态。",
    },
    {
      name: "onResolveChange / defaultResolved",
      type: "(resolved) => void / boolean",
      defaultValue: "— / false",
      description: "提供 onResolveChange 后显示解决按钮；点击切换已解决态并回传。",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "—",
      description: "提供后标题区右上角显示关闭按钮。",
    },
  ],
  accessibility: [
    '消息流是 aria-live="polite" 区域，等待回复时根节点暴露 aria-busy。',
    "状态行是原生 button，使用 aria-expanded/aria-controls 关联明细面板；收起时明细整块 inert 并 aria-hidden。",
    "表情回应按钮使用 aria-pressed 表达选中态，并提供包含表情、数量与选择状态的可访问名称。",
    "输入框有真实 label，回车发送；中文输入法组词阶段按回车不会误发送。",
    "进入动画、输入中圆点与折叠过渡在 prefers-reduced-motion 下停用或压缩到近乎瞬时。",
  ],
};
