/**
 * ToolCallsNetwork 详情抽屉的载荷视图：JSON 语法着色与复制按钮。
 */
import { Check, Copy } from "lucide-react";

function renderHighlightedLine(line: string, index: number) {
  const match = /^(\s*)("[^"]+")(:\s*)(.*)$/.exec(line);
  if (!match) {
    return (
      <span className="block text-muted-foreground" key={index}>
        {line}
      </span>
    );
  }
  const [, indent, key, colon, rawVal] = match;
  const val = rawVal ?? "";
  const valCls = val.startsWith('"')
    ? "text-trail-strong"
    : /^(?:-?\d|true|false|null)/.test(val)
      ? "text-warning"
      : "text-muted-foreground";
  return (
    <span className="block" key={index}>
      <span>{indent}</span>
      <span className="text-foreground">{key}</span>
      <span className="text-muted-foreground">{colon}</span>
      <span className={valCls}>{val}</span>
    </span>
  );
}

export function DrawerPayloadView({
  text,
  copied,
  copyLabel,
  onCopy,
}: {
  text: string;
  copied: boolean;
  copyLabel: string;
  onCopy: () => void;
}) {
  return (
    <div className="relative min-w-0">
      <button
        aria-label={copyLabel}
        className="absolute top-2 right-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border/80 bg-card text-muted-foreground shadow-[var(--ui-shadow-xs)] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        onClick={onCopy}
        type="button"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-3 text-success" />
        ) : (
          <Copy aria-hidden="true" className="size-3" />
        )}
      </button>
      <pre
        className="m-0 max-h-52 max-w-full overflow-auto rounded-lg border border-border/70 bg-muted/35 p-2.5 pr-9 font-mono text-[11px] leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动代码容器需要键盘可聚焦
        tabIndex={0}
      >
        <span className="sr-only select-none">{text}</span>
        <code aria-hidden="true" className="block">
          {text.split("\n").map(renderHighlightedLine)}
        </code>
      </pre>
    </div>
  );
}
