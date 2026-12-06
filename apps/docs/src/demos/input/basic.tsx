"use client";

/**
 * 示例：Input 的受控输入、占位文本与禁用状态。
 */
import { Input } from "@matt-ui/ui";

export const InputBasic = () => (
  <div className="flex w-full max-w-sm flex-col gap-3">
    <Input type="email" placeholder="you@example.com" aria-label="邮箱" />
    <Input defaultValue="禁用输入框" disabled aria-label="禁用输入框" />
  </div>
);
