"use client";
/**
 * ButtonGroup 基本用法：共享接缝的并排操作。
 */
import { Button, ButtonGroup } from "@matt-ui/ui";
import { Bold, Italic, Underline } from "lucide-react";

export default function ButtonGroupBasicDemo() {
  return (
    <div className="flex items-center justify-center">
      <ButtonGroup aria-label="文本格式">
        <Button variant="outline" size="icon" aria-label="加粗">
          <Bold />
        </Button>
        <Button variant="outline" size="icon" aria-label="斜体">
          <Italic />
        </Button>
        <Button variant="outline" size="icon" aria-label="下划线">
          <Underline />
        </Button>
      </ButtonGroup>
    </div>
  );
}
