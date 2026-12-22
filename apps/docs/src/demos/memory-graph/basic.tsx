"use client";

import { MemoryGraph, type Memory, type MemoryTool } from "@matt-ui/ui";
import { RotateCcw, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
  BASIC_ACTIVE_TOOLS,
  BASIC_AGENT,
  BASIC_CATALOG,
  BASIC_MEMORIES,
  BASIC_RECALLING,
  BASIC_TOOLS,
  DEMO_NOW,
} from "./data";

const action =
  "inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 hover:bg-accent hover:text-foreground active:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11";

function useResources() {
  const [memories, setMemories] = useState(BASIC_MEMORIES);
  const [tools, setTools] = useState(BASIC_TOOLS);
  const [forgotten, setForgotten] = useState<Memory[]>([]);
  const last = forgotten.at(-1);
  const visible = useMemo(() => {
    if (!forgotten.length) return memories;
    const hidden = new Set(forgotten.map((memory) => memory.id));
    return memories.filter((memory) => !hidden.has(memory.id));
  }, [memories, forgotten]);

  function addFiles(files: File[]) {
    const names = files.map((file) => file.name);
    setMemories((current) => [
      ...current,
      ...names.map((name, index) => ({
        id: `file-${current.length + index}`,
        text: name,
        source: "本地文件名",
        tag: "本地文件",
        learned: DEMO_NOW,
        uses: 0,
      })),
    ]);
  }

  function reset() {
    setForgotten([]);
    setMemories(BASIC_MEMORIES);
    setTools(BASIC_TOOLS);
  }

  function toggle(kind: "memory" | "tool", id: string, enabled: boolean) {
    function update<T extends Memory | MemoryTool>(item: T) {
      if (item.id !== id) return item;
      return { ...item, disabled: !enabled };
    }
    if (kind === "memory") setMemories((current) => current.map(update));
    else setTools((current) => current.map(update));
  }

  return { visible, tools, last, toggle, addFiles, setTools, setForgotten, reset };
}

export default function MemoryGraphBasic() {
  const { visible, tools, last, toggle, addFiles, setTools, setForgotten, reset } = useResources();
  const data = useMemo(() => ({ agent: BASIC_AGENT, memories: visible, tools }), [visible, tools]);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[760px]">
      <MemoryGraph
        data={data}
        using={BASIC_ACTIVE_TOOLS}
        recalling={BASIC_RECALLING}
        now={DEMO_NOW}
        catalog={BASIC_CATALOG}
        onToggle={toggle}
        onForget={(memory) => setForgotten((current) => [...current, memory])}
        onAddFiles={addFiles}
        onAddTool={(tool) => setTools((current) => [...current, tool])}
      />
      <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
        <span aria-live="polite" className="mr-auto min-w-0 truncate">
          {last ? `已遗忘「${last.text}」` : "仅在本页记录文件名，不上传文件"}
        </span>
        {last && (
          <button
            type="button"
            className={action}
            onClick={() => setForgotten((current) => current.slice(0, -1))}
          >
            <Undo2 size={14} aria-hidden />
            撤销
          </button>
        )}
        <button type="button" className={action} onClick={reset}>
          <RotateCcw size={13} aria-hidden />
          重置
        </button>
      </div>
    </div>
  );
}
