import { useLayoutEffect, useRef } from "react";
import { StreamMark } from "./collaboration-stream.mark.js";
import type { StreamAgent } from "./collaboration-stream.types.js";

interface MentionProps {
  agents: readonly StreamAgent[];
  choices: readonly StreamAgent[];
  listId: string;
  listboxLabel: string;
  selected: number;
  onHighlight: (index: number) => void;
  onPick: (agent: StreamAgent) => void;
}

function useMentionScroll(selected: number) {
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const menu = list.current!;
    const row = menu.children[selected] as HTMLButtonElement;
    if (row.offsetTop < menu.scrollTop) menu.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = row.offsetTop + row.offsetHeight - menu.clientHeight;
    }
  }, [selected]);

  return list;
}

export function StreamMentions({
  agents,
  choices,
  listId,
  listboxLabel,
  selected,
  onHighlight,
  onPick,
}: MentionProps) {
  const list = useMentionScroll(selected);
  return (
    <div
      ref={list}
      id={listId}
      data-slot="stream-mentions"
      {...{ role: "listbox" }}
      aria-label={listboxLabel}
      className="absolute bottom-[calc(100%-2px)] left-2 z-(--ui-z-overlay) m-0 flex max-h-48 w-[220px] max-w-[calc(100%-16px)] list-none flex-col gap-px overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-border"
    >
      {choices.map((agent, index) => (
        <button
          type="button"
          tabIndex={-1}
          key={agent.id}
          id={`${listId}-${index}`}
          {...{ role: "option", "aria-selected": selected === index }}
          onMouseDown={(event) => event.preventDefault()}
          onMouseEnter={() => onHighlight(index)}
          onClick={() => onPick(agent)}
          className="flex h-[30px] w-full shrink-0 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-2 text-left font-sans text-[12.5px] text-inherit aria-selected:bg-accent aria-selected:text-accent-foreground"
        >
          <StreamMark agents={agents} id={agent.id} size={14} />
          <span className="truncate">{agent.name}</span>
          {agent.model && (
            <span className="ml-auto max-w-1/2 truncate text-[11.5px] text-muted-foreground">
              {agent.model}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
