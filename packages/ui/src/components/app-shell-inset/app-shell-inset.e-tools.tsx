"use client";

import { ArrowLeft, Search } from "lucide-react";
import { useState } from "react";
import { cn } from "@matt-ui/utils";
import { appShellSectionCardClass } from "./app-shell-inset.variants.js";

export const WorkspaceUrlForm = ({
  placeholder,
  onSearch,
}: {
  placeholder: string;
  onSearch?: (query: string) => void;
}) => {
  const [urlQuery, setUrlQuery] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (urlQuery.trim()) onSearch?.(urlQuery.trim());
      }}
      className="flex h-[34px] items-center gap-2 rounded-[10px] bg-card px-3 shadow-xs transition-shadow duration-(--ui-duration-fast) focus-within:shadow-sm focus-within:ring-2 focus-within:ring-ring"
    >
      <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={urlQuery}
        onChange={(event) => setUrlQuery(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 border-0 bg-transparent text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground"
      />
    </form>
  );
};

export const ActiveToolView = ({
  title,
  note,
  onNoteChange,
  onBack,
}: {
  title: string;
  note: string;
  onNoteChange: (val: string) => void;
  onBack: () => void;
}) => (
  <div className={cn(appShellSectionCardClass, "flex flex-col gap-2.5 p-3")}>
    <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
      <span className="truncate text-[13px] font-medium text-foreground">{title}</span>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border-0 bg-secondary px-2 text-[11px] font-medium text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <ArrowLeft className="size-3" aria-hidden="true" />
        <span>返回</span>
      </button>
    </div>
    <textarea
      rows={7}
      aria-label={title}
      value={note}
      onChange={(event) => onNoteChange(event.target.value)}
      placeholder="在此记录命令输出、临时笔记或引用链接…"
      className="box-border w-full resize-none rounded-lg border-0 bg-secondary/60 p-2.5 font-mono text-xs leading-relaxed text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    />
  </div>
);
