"use client";
/**
 * 评论输入条：block-end 工具行与错误态。
 */
import {
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupTextarea,
} from "@matt-ui/ui";

export default function InputGroupComposerDemo() {
  return (
    <div className="mx-auto w-full max-w-sm space-y-3">
      <InputGroup>
        <InputGroupTextarea placeholder="写下你的评论…" aria-label="评论内容" rows={3} />
        <InputGroupAddon align="block-end" className="justify-end">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              取消
            </Button>
            <Button variant="primary" size="sm">
              发表评论
            </Button>
          </div>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput
          aria-label="邮箱"
          aria-invalid="true"
          defaultValue="not-an-email"
          placeholder="邮箱地址"
        />
      </InputGroup>
      <p className="text-xs text-muted-foreground">
        错误态：控件携带 aria-invalid 时外壳整体转红。
      </p>
    </div>
  );
}
