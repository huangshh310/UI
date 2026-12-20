import type { ComponentDoc } from "./registry.types";

export const COMMENTS_PANEL_DOC: ComponentDoc = {
  slug: "comments-panel",
  name: "Comments Panel",
  description:
    "评论列表面板：评论由使用者经 data 提供并可经 adapter 从自有接口转换。支持受控筛选与排序、运行与撤销 /edit 指令、逐条解决、固定输入区与加载 / 空 / 错误状态；所有动作只回调使用者，适合文档旁的协作侧栏。",
  category: "ai",
  registryName: "comments-panel",
  createdAt: "2026-12-14",
  usage: `import { CommentsPanel, type CommentsPanelData } from "@/components/ui/comments-panel";

// 评论服务返回的原始结构，字段命名由你的后端决定
interface DocComment {
  uuid: string;
  creator: { full_name: string; photo?: string };
  message: string;
  created: string;
  state: "open" | "done";
  applied: boolean;
}

const toComments = (rows: DocComment[]): CommentsPanelData =>
  rows.map((row) => ({
    id: row.uuid,
    author: { name: row.creator.full_name, avatarUrl: row.creator.photo },
    createdAt: Date.parse(row.created),
    text: row.message,
    resolved: row.state === "done",
    applied: row.applied,
  }));

export function Sidebar({ rows, isLoading, error, refetch, me }: {
  rows?: DocComment[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  me: { name: string; avatarUrl?: string };
}) {
  return (
    <CommentsPanel
      data={rows}
      adapter={toComments}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      currentUser={me}
      // 每个动作只回调；写回后端并刷新 rows 后，面板按新数据渲染
      onAdd={(text) => api.addComment(text).then(refetch)}
      onRunEdit={(comment) => api.applyEdit(comment.id).then(refetch)}
      onUndoEdit={(comment) => api.undoEdit(comment.id).then(refetch)}
      onResolveChange={(comment, resolved) => api.resolve(comment.id, resolved).then(refetch)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "筛选、排序与运行 /edit",
      description:
        "全部、提问、编辑三个页签过滤评论；排序菜单切换最新/最早；/edit 评论运行后由示例写回 applied，显示「编辑已应用」并可撤销；悬停显示逐条解决；关闭后保留草稿并可在外部重新打开。",
      file: "comments-panel/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动评论区的加载骨架、空态与带重试的错误态；标题栏与筛选工具栏在各状态下保持可见。",
      file: "comments-panel/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      directory: false,
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入评论服务的原始响应，adapter 转换为 CommentsPanelComment；同时演示受控筛选、formatDate 与 labels 覆盖。未提供回调时面板只读。",
      file: "comments-panel/adapter.tsx",
    },
  ],
  api: [
    {
      name: "data",
      type: "CommentsPanelComment[] | TSource",
      defaultValue: "—",
      description:
        "评论列表，由使用者维护；text 以 /edit 开头时识别为可运行编辑，resolved 与 applied 字段决定解决与已应用状态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CommentsPanelComment[]",
      defaultValue: "—",
      description: "把自有接口数据转换为评论列表；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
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
      defaultValue: "评论图标与「还没有评论」",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "currentUser",
      type: "CommentsPanelAuthor",
      defaultValue: "—",
      description: "底部输入区显示的当前用户头像；缺省时不显示头像。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "浮窗标题。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.placeholder",
      description: "输入框占位文案。",
    },
    {
      name: "filter",
      type: '"all" | "questions" | "edits"',
      defaultValue: "—",
      description: "受控筛选页签。",
    },
    {
      name: "defaultFilter",
      type: '"all" | "questions" | "edits"',
      defaultValue: '"all"',
      description: "非受控初始筛选页签。",
    },
    {
      name: "sort",
      type: '"newest" | "oldest"',
      defaultValue: "—",
      description: "受控排序方式。",
    },
    {
      name: "defaultSort",
      type: '"newest" | "oldest"',
      defaultValue: '"newest"',
      description: "非受控初始排序方式。",
    },
    {
      name: "formatDate",
      type: "(date: Date) => string",
      defaultValue: "运行环境地区的月日格式",
      description: "超过 30 天的评论日期格式。",
    },
    {
      name: "labels",
      type: "Partial<CommentsPanelLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（页签、排序、运行编辑、解决、播报、相对时间与状态文案等）。",
    },
    {
      name: "onFilterChange",
      type: "(filter: CommentsPanelFilter) => void",
      defaultValue: "—",
      description: "切换筛选页签时触发。",
    },
    {
      name: "onSortChange",
      type: "(sort: CommentsPanelSort) => void",
      defaultValue: "—",
      description: "切换排序方式时触发。",
    },
    {
      name: "onAdd",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "提交新评论时回调正文，新评论由使用者追加到 data；未提供时不渲染输入区。",
    },
    {
      name: "onRunEdit",
      type: "(comment: CommentsPanelComment) => Promise<void> | void",
      defaultValue: "—",
      description:
        "运行 /edit 评论；Promise 完成前按钮显示「运行中…」，拒绝时显示「重试」。未提供时不渲染运行按钮。",
    },
    {
      name: "onUndoEdit",
      type: "(comment: CommentsPanelComment) => Promise<void> | void",
      defaultValue: "—",
      description: "撤销已应用的 /edit；未提供时不渲染撤销按钮。",
    },
    {
      name: "onResolveChange",
      type: "(comment: CommentsPanelComment, resolved: boolean) => void",
      defaultValue: "—",
      description: "切换解决状态时回传切换后的状态；未提供时不渲染解决按钮。",
    },
    {
      name: "onClose",
      type: "() => void",
      defaultValue: "—",
      description: "提供后标题栏显示关闭按钮。",
    },
  ],
  accessibility: [
    "筛选使用 tablist/tab/tabpanel，页签通过 aria-selected 与 aria-controls 关联滚动区域。",
    "排序使用菜单与 menuitemradio，支持键盘展开、方向键切换与 Escape 关闭。",
    "逐条解决按钮使用 aria-pressed，并在「解决评论 / 重新打开评论」之间切换可访问名称。",
    "评论列表使用 aria-live 播报新增评论；解决、运行与撤销结果同时写入 output 状态区。加载态标记 aria-busy，错误态以 role=alert 播报。",
    "滚动区域可键盘聚焦；输入框有真实 label，回车发送且中文输入法组词阶段不会误发送。",
    "触屏下解决、排序、发送与输入框放大到 44px 命中区域，动效遵循 prefers-reduced-motion。",
  ],
};
