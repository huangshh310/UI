"use client";

/**
 * 示例：PasswordInput 的显隐切换、辅助说明与错误状态。
 */
import { PasswordInput } from "@matt-ui/ui";
import { useState } from "react";

const PasswordInputBasic = () => {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <PasswordInput
        label="密码"
        description="点击右侧眼睛可临时查看明文；两个输入框的可见状态受控联动。"
        placeholder="输入密码"
        required
        revealed={revealed}
        onRevealedChange={setRevealed}
      />
      <PasswordInput
        label="确认密码"
        error="两次输入的密码不一致"
        defaultValue="matt-ui"
        revealed={revealed}
        onRevealedChange={setRevealed}
      />
    </div>
  );
};

export default PasswordInputBasic;
