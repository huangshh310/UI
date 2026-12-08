"use client";
/**
 * 操作按钮与 Kbd 提示：复制链接与文档搜索条。
 */
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, Kbd } from "@matt-ui/ui";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

export default function InputGroupActionsDemo() {
  const [copied, setCopied] = useState(false);

  return (
    <div className="mx-auto w-full max-w-sm space-y-3">
      <InputGroup>
        <InputGroupInput readOnly value="https://ui.mattverse.dev/r/kbd" aria-label="分享链接" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label={copied ? "已复制" : "复制链接"}
            onClick={() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
          >
            {copied ? <Check className="text-success" /> : <Copy />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="搜索文档…" aria-label="搜索文档" />
        <InputGroupAddon align="inline-end">
          <Kbd>⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
