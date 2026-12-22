"use client";

/**
 * 示例：定价页评论浮窗。评论数据由示例维护，新增、解决、运行与撤销 /edit 都在回调里写回数据。
 */
import { CommentsPanel, type CommentsPanelComment } from "@matt-ui/ui";
import { useState } from "react";
import { applyEditRequest, COMMENTS, CURRENT_USER } from "./data";

const patch = (list: CommentsPanelComment[], id: string, change: Partial<CommentsPanelComment>) =>
  list.map((comment) => (comment.id === id ? { ...comment, ...change } : comment));

export default function CommentsPanelBasicDemo() {
  const [comments, setComments] = useState<CommentsPanelComment[]>(COMMENTS);
  const [closed, setClosed] = useState(false);

  return (
    <div className="grid w-full min-w-0 max-w-[400px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <div hidden={closed} className="w-full min-w-0">
        <CommentsPanel
          data={comments}
          currentUser={CURRENT_USER}
          onAdd={(text) =>
            setComments((list) => [
              ...list,
              { id: `local-${Date.now()}`, author: CURRENT_USER, createdAt: Date.now(), text },
            ])
          }
          onResolveChange={(comment, resolved) =>
            setComments((list) => patch(list, comment.id, { resolved }))
          }
          onRunEdit={async (comment) => {
            await applyEditRequest();
            setComments((list) => patch(list, comment.id, { applied: true }));
          }}
          onUndoEdit={(comment) =>
            setComments((list) => patch(list, comment.id, { applied: false }))
          }
          onClose={() => setClosed(true)}
        />
      </div>
      {closed && (
        <button
          type="button"
          onClick={() => setClosed(false)}
          className="cursor-pointer rounded-md bg-card px-4 py-3 text-sm text-foreground shadow-sm ring-1 ring-border hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          重新打开评论
        </button>
      )}
    </div>
  );
}
