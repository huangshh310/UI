"use client";
/**
 * 示例：无文件夹与应用连接的最小输入框,自定义模型列表。
 */
import { ChatComposer } from "@matt-ui/ui";

const models = [
  { id: "fast", name: "快答模型" },
  { id: "deep", name: "深思模型" },
];
export function ChatComposerMinimal() {
  return (
    <ChatComposer
      models={models}
      tray={false}
      folders={[]}
      apps={[]}
      placeholder="描述要审核的代码变更..."
      dictation="检查这个分支的鉴权改动并给出风险清单"
      onSend={(message, details) => console.log(message, details)}
    />
  );
}
