/**
 * PasswordInput 的内部视觉部件：显隐按钮与反馈文案。
 */
import { Eye, EyeOff } from "lucide-react";

const buttonClass =
  "absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid";

export const PasswordVisibilityButton = ({
  shown,
  onToggle,
}: {
  shown: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-label={shown ? "隐藏密码" : "显示密码"}
    aria-pressed={shown}
    onClick={onToggle}
    className={buttonClass}
  >
    {shown ? (
      <EyeOff aria-hidden="true" className="size-3.5" />
    ) : (
      <Eye aria-hidden="true" className="size-3.5" />
    )}
  </button>
);
