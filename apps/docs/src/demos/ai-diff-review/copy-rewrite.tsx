"use client";

/**
 * 示例：AiDiffReview 面向 C 端文案润色与邮件改写的轻量审阅卡片。
 */
import { AiDiffReview, type AiDiffLine } from "@matt-ui/ui";

const COPY_LINES: AiDiffLine[] = [
  { id: "c1", lineNumber: 1, type: "context", content: "主题：本周产品体验优化同步" },
  {
    id: "c2",
    lineNumber: 2,
    type: "remove",
    content: "我们修了一些 bug，并且改了模型选择器的样式。",
  },
  {
    id: "c3",
    lineNumber: 2,
    type: "add",
    content: "本次更新重写了模型推理深度滑块的弹簧物理反馈，并统一了双主题对比度细节。",
  },
  { id: "c4", lineNumber: 3, type: "context", content: "欢迎大家体验后在群里随时反馈。" },
];

export default function AiDiffReviewCopyRewriteDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiDiffReview
        theme="adaptive"
        fileName="release-note-draft.md"
        language="markdown"
        summary="AI 润色：将口语化汇报改写为更专业清晰的更新摘要"
        lines={COPY_LINES}
      />
    </div>
  );
}
