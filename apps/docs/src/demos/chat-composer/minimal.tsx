"use client";
/**
 * 示例：无文件夹与应用连接的最小输入框，自定义模型列表。
 */
import { ChatComposer } from "@matt-ui/ui";
import { MINIMAL_MODELS } from "./data";

export default function ChatComposerMinimal() {
  return (
    <ChatComposer
      models={MINIMAL_MODELS}
      tray={false}
      placeholder="描述要审核的代码变更..."
      dictation="检查这个分支的鉴权改动并给出风险清单"
      onSend={() => {}}
    />
  );
}
