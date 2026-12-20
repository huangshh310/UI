/**
 * 示例：四种视觉风格（default / terminal / elevated / minimal）并排对比。
 */
import { CodeSnippetDeck } from "@matt-ui/ui";
import { SHORT_SNIPPETS, STATIC_SNIPPETS, SHARED_PARAMS } from "./data";

export default function CodeSnippetDeckVariantsDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      <CodeSnippetDeck
        variant="default"
        badge="DEFAULT"
        title="浅色编辑卡"
        snippets={SHORT_SNIPPETS}
        parameters={SHARED_PARAMS}
      />
      <CodeSnippetDeck
        variant="terminal"
        badge="TERMINAL"
        title="曜石黑终端"
        snippets={SHORT_SNIPPETS}
        parameters={SHARED_PARAMS}
      />
      <CodeSnippetDeck
        variant="elevated"
        badge="ELEVATED"
        title="双层浮雕画框"
        snippets={SHORT_SNIPPETS}
        parameters={SHARED_PARAMS}
      />
      <CodeSnippetDeck
        variant="minimal"
        badge="MINIMAL"
        title="极简命令条"
        snippets={STATIC_SNIPPETS}
      />
    </div>
  );
}
