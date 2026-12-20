/**
 * 示例：多行 AI 接口请求，开启行号槽、自动换行开关与模型参数预设芯片。
 */
import { CodeSnippetDeck } from "@matt-ui/ui";
import { AI_SNIPPETS, AI_PARAMETERS } from "./data";

export default function CodeSnippetDeckTerminalDemo() {
  return (
    <CodeSnippetDeck
      variant="terminal"
      badge="POST"
      showLineNumbers
      allowWrapToggle
      snippets={AI_SNIPPETS}
      parameters={AI_PARAMETERS}
    />
  );
}
