"use client";
/**
 * 文本格 + 输入 + 操作：域名注册的接缝组合。
 */
import { Button, ButtonGroup, ButtonGroupText, Input } from "@matt-ui/ui";

export default function ButtonGroupWithInputDemo() {
  return (
    <div className="flex items-center justify-center">
      <ButtonGroup aria-label="注册域名">
        <ButtonGroupText>https://</ButtonGroupText>
        <Input
          aria-label="域名"
          placeholder="your-project"
          className="h-auto w-44 rounded-none border-y border-x-0 px-3 py-2 shadow-none"
        />
        <ButtonGroupText>.com</ButtonGroupText>
        <Button variant="primary">注册</Button>
      </ButtonGroup>
    </div>
  );
}
