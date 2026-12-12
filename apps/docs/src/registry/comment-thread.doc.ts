import CommentThreadBasicDemo from "@/demos/comment-thread/basic";
import type { ComponentDoc } from "./registry.types";

export const COMMENT_THREAD_DOC: ComponentDoc = {
  slug: "comment-thread",
  name: "Comment Thread",
  description:
    "卡片式评论线程：主评论中的 `/命令` 渲染为等宽 chip，智能体以像素星形头像报告执行结果，Details 折叠明细平滑展开，回复最多缩进两层，底部常驻输入框，新回复滑入追加，可 Resolve 淡化整个线程。",
  category: "ai",
  registryName: "comment-thread",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { CommentThread } from "@/components/ui/comment-thread";

export function Example() {
  return (
    <CommentThread
      comment={{
        id: "edit-request",
        author: { name: "林娜", kind: "user" },
        body: "\`/edit\` 把定价页的 customers 改成 members。",
        status: "done",
        statusLabel: "编辑已完成",
        details: ["pricing.tsx:24  customers → members"],
        replies: [
          { id: "r1", author: { name: "Atlas", kind: "agent" }, body: "完成——共替换 3 处。" },
        ],
      }}
      onReply={(body) => console.log(body)}
      onResolveChange={(resolved) => console.log(resolved)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "编辑命令与智能体回执",
      description:
        "用户用 `/edit` 命令发起修改，智能体报告执行结果并附四行等宽明细；点击状态行展开 Details，底部输入框回车发送后模拟智能体自动回执，右上角「解决」按钮将线程淡化为已解决态。",
      file: "comment-thread/basic.tsx",
      Demo: CommentThreadBasicDemo,
    },
  ],
  api: [
    {
      name: "comment",
      type: "CommentThreadItem",
      defaultValue: "必填",
      description:
        "主评论：author（kind 为 agent 时使用像素星形头像）、body（反引号片段渲染为命令 chip）、status、details（字符串行或 label/value 对）、可嵌套的 replies",
    },
    { name: "title", type: "ReactNode", defaultValue: '"评论"', description: "卡片标题" },
    {
      name: "replyPlaceholder",
      type: "string",
      defaultValue: '"回复这条评论…"',
      description: "回复输入框占位文案",
    },
    {
      name: "onReply",
      type: "(body: string) => void",
      defaultValue: "—",
      description: "提交非空回复时触发，本地同时以滑入动画追加一条「你」的回复",
    },
    {
      name: "onResolveChange",
      type: "(resolved: boolean) => void",
      defaultValue: "—",
      description: "提供后标题区显示解决按钮，切换已解决态并回传",
    },
    {
      name: "defaultResolved",
      type: "boolean",
      defaultValue: "false",
      description: "初始已解决态（非受控）",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "—",
      description: "提供后标题区右上角显示关闭按钮",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "状态行是原生 button，使用 aria-expanded/aria-controls 关联详情面板；无详情时按钮禁用。",
    "详情面板以网格行过渡展开，关闭时设置 inert 与 aria-hidden，避免焦点进入不可见内容。",
    "解决按钮使用 aria-pressed 表达已解决状态。",
    "回复输入框带可访问名称，处理中状态禁用输入与提交。",
    "新回复滑入动画与处理中旋转图标在 prefers-reduced-motion 下停用。",
  ],
};
