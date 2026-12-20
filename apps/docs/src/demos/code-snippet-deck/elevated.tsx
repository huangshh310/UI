/**
 * 示例：双层浮雕画框（elevated）与多文件切换，实时调整主题主色与圆角 Token。
 */
import { CodeSnippetDeck } from "@matt-ui/ui";
import { THEME_SNIPPETS, THEME_PARAMETERS } from "./data";

export default function CodeSnippetDeckElevatedDemo() {
  return (
    <CodeSnippetDeck
      variant="elevated"
      badge="THEME"
      showLineNumbers
      snippets={THEME_SNIPPETS}
      parameters={THEME_PARAMETERS}
    />
  );
}
