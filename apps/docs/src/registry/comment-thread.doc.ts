import type { ComponentDoc } from "./registry.types";

export const COMMENT_THREAD_DOC: ComponentDoc = {
  slug: "comment-thread",
  name: "Comment Thread",
  description:
    "评论浮窗：消息由使用者经 data 提供并可经 adapter 从自有接口转换。支持展开助理执行明细、引用回复、表情回应、受控已解决态与加载 / 空 / 错误状态；回复、回应、解决与关闭只回调使用者。",
  category: "ai",
  registryName: "comment-thread",
  createdAt: "2026-12-12",
  usage: `import { CommentThread, type CommentThreadData } from "@/components/ui/comment-thread";

// 评论服务返回的原始结构，字段命名由你的后端决定
interface ApiComment {
  comment_id: string;
  user: { display_name: string; is_bot: boolean };
  content: string;
  posted_at: string;
}

const toThread = (rows: ApiComment[]): CommentThreadData =>
  rows.map((row) => ({
    id: row.comment_id,
    author: { name: row.user.display_name, kind: row.user.is_bot ? "agent" : "user" },
    createdAt: Date.parse(row.posted_at),
    body: row.content,
  }));

export function PricingComments({ comments, isLoading, error, refetch, resolved, setResolved }: {
  comments?: ApiComment[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  resolved: boolean;
  setResolved: (resolved: boolean) => void;
}) {
  return (
    <CommentThread
      title="定价页文案"
      assistant={{ name: "Atlas", kind: "agent" }}
      data={comments}
      adapter={toThread}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      resolved={resolved}
      onResolveChange={setResolved}
      // 返回 Promise 时组件展示助理输入中；新消息写回 comments 后由 data 渲染
      onReply={(body, quote) => api.reply({ body, quoteId: quote?.messageId }).then(refetch)}
      onReact={(messageId, emoji, active) => api.react(messageId, emoji, active)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "查看编辑结果",
      description:
        "点击「编辑已完成」查看三项改动，或在底部追问页脚的处理方式。示例在 onReply 中追加用户消息并模拟助理回复，关闭后重新打开仍可继续编辑草稿。",
      file: "comment-thread/basic.tsx",
    },
    {
      slug: "collaboration",
      directory: false,
      name: "多人讨论",
      description:
        "悬停或用键盘聚焦某条消息即可引用回复。表情回应经 onReact 写回数据，已解决态为受控模式。",
      file: "comment-thread/collaboration.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动消息区的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "comment-thread/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      directory: false,
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入评论服务的原始响应，adapter 转换为消息；同时演示 formatDate 与 labels 覆盖。",
      file: "comment-thread/adapter.tsx",
    },
  ],
  api: [
    {
      name: "data",
      type: "CommentThreadMessage[] | TSource",
      defaultValue: "—",
      description: "线程消息，由使用者维护；新回复需由使用者追加。缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CommentThreadMessage[]",
      defaultValue: "—",
      description: "把自有接口数据转换为消息列表；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有消息为 success，无消息为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "评论图标与空态文案",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "assistant",
      type: "CommentThreadAuthor",
      defaultValue: "—",
      description:
        "智能体。提供后输入框占位提示 @提及，onReply 的 Promise 未完成时显示输入中状态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "浮窗标题。",
    },
    {
      name: "resolved",
      type: "boolean",
      defaultValue: "—",
      description: "受控已解决态。",
    },
    {
      name: "defaultResolved",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始已解决态。",
    },
    {
      name: "formatDate",
      type: "(date: Date) => string",
      defaultValue: "运行环境地区的月日格式",
      description: "超过 30 天的消息日期格式。",
    },
    {
      name: "labels",
      type: "Partial<CommentThreadLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（消息数、解决、输入占位、相对时间、状态行与状态文案等）。",
    },
    {
      name: "onReply",
      type: "(body: string, quote: CommentThreadQuote | null) => Promise<void> | void",
      defaultValue: "—",
      description:
        "提交回复时触发，第二个参数为引用摘要或 null；返回 Promise 时等待期间显示输入中，拒绝时显示错误提示。未提供时不渲染回复框与引用按钮。",
    },
    {
      name: "onReact",
      type: "(messageId: string, emoji: string, active: boolean) => void",
      defaultValue: "—",
      description: "切换表情回应时触发，active 为切换后的状态；未提供时表情回应只读展示。",
    },
    {
      name: "onResolveChange",
      type: "(resolved: boolean) => void",
      defaultValue: "—",
      description: "提供后标题区显示解决按钮；点击时回传切换后的状态。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "—",
      description: "提供后标题区右上角显示关闭按钮。",
    },
  ],
  accessibility: [
    '消息流是 aria-live="polite" 区域，等待回复或加载时根节点暴露 aria-busy；错误态以 role=alert 播报。',
    "状态行是原生 button，使用 aria-expanded/aria-controls 关联明细面板；收起时明细整块 inert 并 aria-hidden。",
    "表情回应按钮使用 aria-pressed 表达选中态，并提供包含表情、数量与选择状态的可访问名称；只读回应以读屏文本提供同样信息。",
    "输入框有真实 label，回车发送；中文输入法组词阶段按回车不会误发送。",
    "进入动画、输入中圆点与折叠过渡在 prefers-reduced-motion 下停用或压缩到近乎瞬时。",
  ],
};
