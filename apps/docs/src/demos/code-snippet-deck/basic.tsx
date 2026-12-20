/**
 * 示例：CodeSnippetDeck 主展示。曜石黑终端风格，支持语言切换、预设快捷芯片、聚焦联动高亮与自动换行。
 */
import { CodeSnippetDeck } from "@matt-ui/ui";
import { SNIPPETS, PARAMETERS } from "./data";

const CodeSnippetDeckBasic = () => (
  <CodeSnippetDeck
    variant="terminal"
    badge="GET"
    title="/v1/projects"
    allowWrapToggle
    snippets={SNIPPETS}
    parameters={PARAMETERS}
  />
);

export default CodeSnippetDeckBasic;
