import CommentsPanelBasicDemo from "@/demos/comments-panel/basic";
import type { ComponentDoc } from "./registry.types";

export const COMMENTS_PANEL_DOC: ComponentDoc = {
  slug: "comments-panel",
  name: "Comments Panel",
  description:
    "带筛选、可运行与撤销 /edit 指令、逐条解决和固定输入区的评论列表面板，适合文档旁的协作侧栏。",
  category: "ai",
  registryName: "comments-panel",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  createdAt: "2026-12-14",
  usage: `import { CommentsPanel } from "@/components/ui/comments-panel";

export function Sidebar({ comments, me }) {
  return (
    <CommentsPanel
      comments={comments}
      currentUser={me}
      onAdd={(comment) => api.saveComment(comment)}
      onRunEdit={(comment) => api.applyEdit(comment.text)}
      onUndoEdit={(comment) => api.undoEdit(comment.text)}
      onResolveChange={(comment, resolved) => api.resolve(comment.id, resolved)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "筛选、排序与运行 /edit",
      description:
        "全部、提问、编辑三个页签过滤评论；排序菜单切换最新/最早；/edit 评论运行后显示「编辑已应用」并可撤销；悬停显示逐条解决；关闭后保留草稿并可在外部重新打开。",
      file: "comments-panel/basic.tsx",
      Demo: CommentsPanelBasicDemo,
    },
  ],
  api: [
    {
      name: "comments",
      type: "CommentsPanelComment[]",
      defaultValue: "—",
      description:
        "初始评论列表；组件内部维护新增评论、解决状态与已运行编辑。text 以 /edit 开头时识别为可运行编辑。",
    },
    {
      name: "currentUser",
      type: "CommentsPanelAuthor",
      defaultValue: '{ name: "你" }',
      description: "新评论作者，同时用于底部输入区头像。",
    },
    {
      name: "title / placeholder",
      type: "string / string",
      defaultValue: '"评论" / "添加评论，或输入 /edit…"',
      description: "浮窗标题与输入框占位文案。",
    },
    {
      name: "defaultFilter / defaultSort",
      type: '"all" | "questions" | "edits" / "newest" | "oldest"',
      defaultValue: '"all" / "newest"',
      description: "初始筛选页签与排序方式。",
    },
    {
      name: "onAdd",
      type: "(comment) => void",
      defaultValue: "—",
      description: "新增评论后回调，可用于持久化。",
    },
    {
      name: "onRunEdit",
      type: "(comment) => Promise<void> | void",
      defaultValue: "—",
      description:
        "运行 /edit 评论；Promise 完成前按钮显示「运行中…」，完成后移除操作并减少编辑计数。",
    },
    {
      name: "onUndoEdit",
      type: "(comment) => Promise<void> | void",
      defaultValue: "—",
      description: "撤销已应用的 /edit；组件会立即恢复评论的「运行编辑」状态并回调。",
    },
    {
      name: "onResolveChange",
      type: "(comment, resolved) => void",
      defaultValue: "—",
      description:
        "逐条解决状态切换时回调；已解决项保留在「全部」，用划线、绿色完成标记和可读的正文表示。",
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
    "编辑完成后显示「编辑已应用」与「撤销」；撤销恢复运行按钮，已应用项继续留在编辑筛选中。",
    "评论列表使用 aria-live 播报新增评论；新增、解决、运行与撤销结果同时写入 output 状态区。",
    "滚动区域可键盘聚焦；输入框有真实 label，回车发送且中文输入法组词阶段不会误发送。",
    "触屏下解决、排序、发送与输入框放大到 44px 命中区域，动效遵循 prefers-reduced-motion。",
  ],
};
