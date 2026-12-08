"use client";
/**
 * InputGroup 基本用法：前缀图标与后缀文本附加件。
 */
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@matt-ui/ui";
import { Search } from "lucide-react";

export default function InputGroupBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-sm space-y-3">
      <InputGroup>
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput placeholder="搜索组件…" aria-label="搜索组件" />
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="your-handle" aria-label="用户名" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>@mattui.dev</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
