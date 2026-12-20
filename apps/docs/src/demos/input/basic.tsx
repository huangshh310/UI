"use client";

/**
 * 示例：Input 的受控输入、校验错误、只读与禁用状态。
 */
import { Input, InputFeedback } from "@matt-ui/ui";
import { useState } from "react";

const InputBasic = () => {
  const [email, setEmail] = useState("");
  const invalid = email.length > 0 && !email.includes("@");

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Input
          type="email"
          required
          placeholder="you@example.com"
          aria-label="邮箱"
          aria-describedby="input-basic-feedback"
          aria-invalid={invalid || undefined}
          value={email}
          onValueChange={setEmail}
        />
        <InputFeedback
          id="input-basic-feedback"
          description="用于接收账单通知。"
          error={invalid ? "请输入有效的邮箱地址。" : undefined}
        />
      </div>
      <Input defaultValue="只读输入框" readOnly aria-label="只读输入框" />
      <Input defaultValue="禁用输入框" disabled aria-label="禁用输入框" />
    </div>
  );
};

export default InputBasic;
