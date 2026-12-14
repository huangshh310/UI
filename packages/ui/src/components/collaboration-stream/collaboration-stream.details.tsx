import { cn } from "@matt-ui/utils";
import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import type { StreamDetails } from "./collaboration-stream.types.js";

function StreamTile({ icon, small }: { icon: ReactNode; small: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-sm bg-card align-middle shadow-xs ring-1 ring-border",
        small ? "size-4 [&>svg]:size-3" : "size-5 [&>svg]:size-3.5",
      )}
    >
      {icon}
    </span>
  );
}
export function MessageText({
  text,
  logos,
}: {
  text: string;
  logos?: Readonly<Record<string, ReactNode>>;
}) {
  if (!logos) return text;
  const names = Object.keys(logos).filter(Boolean);
  const parts: ReactNode[] = [];
  let offset = 0;
  while (offset < text.length) {
    let first = text.length,
      match = "";
    for (const name of names) {
      const position = text.indexOf(name, offset);
      if (
        position >= 0 &&
        (position < first || (position === first && name.length > match.length))
      ) {
        first = position;
        match = name;
      }
    }
    parts.push(text.slice(offset, first));
    if (!match) break;
    parts.push(
      <span key={first} className="inline-flex max-w-full items-center gap-1 align-bottom">
        <StreamTile icon={logos[match]} small />
        {match}
      </span>,
    );
    offset = first + match.length;
  }
  return parts;
}
export function StreamDetail({ facts, items }: StreamDetails) {
  return (
    <div
      data-slot="stream-detail"
      className="flex w-full max-w-[560px] flex-col gap-[10px] rounded-xl bg-card px-3 pt-[10px] pb-3 shadow-sm ring-1 ring-border [overflow-wrap:anywhere]"
    >
      {!!facts?.length && (
        <dl className="m-0 flex flex-wrap gap-x-5 gap-y-1.5">
          {facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt className="text-[10.5px] leading-[15px] tracking-wide text-muted-foreground uppercase">
                {fact.label}
              </dt>
              <dd className="m-0 text-[12.5px] leading-[19px] font-medium tabular-nums">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {!!items?.length && (
        <ul
          className={cn(
            "m-0 grid list-none gap-0.5 p-0",
            !!facts?.length && "border-0 border-t border-solid border-border pt-2",
          )}
        >
          {items.map((item, index) => (
            <li
              key={index}
              className="flex min-h-[26px] min-w-0 items-center gap-2 @max-[420px]:grid @max-[420px]:grid-cols-[20px_1fr] @max-[420px]:gap-y-0"
            >
              <StreamTile icon={item.icon ?? <FileText />} small={false} />
              <span className="text-[12.5px]">{item.label}</span>
              <span className="text-[12px] text-muted-foreground @max-[420px]:col-start-2">
                {item.detail}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
