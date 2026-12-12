/**
 * EmailDraft 的卡片、语气 pill、收件人滑换与正文淡入样式。
 */
import { cva } from "class-variance-authority";

export const emailDraftVariants = cva("w-full font-sans text-foreground");

export const EMAIL_DRAFT_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const EMAIL_TONE_ACTIVE_CLASS = "border-transparent bg-foreground text-background shadow-sm";
export const EMAIL_TONE_IDLE_CLASS =
  "border-transparent bg-transparent text-muted-foreground hover:bg-foreground/6 hover:text-foreground";

/**
 * 收件人切换与正文换档的动画关键帧。
 * 全局唯一类名前缀 ed-；prefers-reduced-motion 下降级为无动画。
 */
export const EMAIL_DRAFT_KEYFRAMES = `
@keyframes ed-slide-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes ed-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
.ed-slide-in { animation: ed-slide-in 240ms ease-out both; }
.ed-fade-in { animation: ed-fade-in 260ms ease-out both; }
@media (prefers-reduced-motion: reduce) {
  .ed-slide-in, .ed-fade-in { animation: none; }
}
`;
