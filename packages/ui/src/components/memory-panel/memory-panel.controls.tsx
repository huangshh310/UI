import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { cn } from "@matt-ui/utils";
import { Search, X } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useMemoryLabels, type MemoryGroup } from "./memory-panel.model.js";
import { memoryPanelStyles } from "./memory-panel.variants.js";

export interface CategoryProps {
  groups: Map<string, MemoryGroup>;
  selected: string | null;
  choose: (category: string | null) => void;
  total?: number;
}

function updateFade(bar: HTMLElement) {
  const left = bar.scrollLeft > 1;
  const right = bar.scrollWidth - bar.clientWidth - bar.scrollLeft > 1;
  bar.dataset.mpFade = left && right ? "both" : left ? "left" : right ? "right" : "none";
}

function useChipScroll(index: number) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const radio = bar.querySelectorAll<HTMLElement>('[role="radio"]')[index];
    if (radio && bar.scrollWidth > bar.clientWidth) {
      const bounds = bar.getBoundingClientRect();
      const rect = radio.getBoundingClientRect();
      if (rect.left < bounds.left + 20) bar.scrollLeft += rect.left - bounds.left - 20;
      else if (rect.right > bounds.right - 20) bar.scrollLeft += rect.right - bounds.right + 20;
    }
    updateFade(bar);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => updateFade(bar));
    observer.observe(bar);
    return () => observer.disconnect();
  }, [index]);
  return ref;
}

export function Categories({ groups, selected, choose, total }: CategoryProps) {
  const labels = useMemoryLabels();
  const names = Array.from(groups.keys());
  const filter = total !== undefined;
  const options = filter ? [null, ...names] : names;
  const tabs = useChipScroll(options.indexOf(selected));
  return (
    <RadioGroup<number>
      ref={tabs}
      aria-label={filter ? labels.categories : labels.newCategory}
      aria-orientation="horizontal"
      className={memoryPanelStyles.tabs}
      value={options.indexOf(selected)}
      onValueChange={(value) => choose(options[value] ?? null)}
      onScroll={(event) => updateFade(event.currentTarget)}
    >
      {options.map((name, index) => (
        <Radio.Root
          key={name === null ? "all" : `group-${name}`}
          value={index}
          className={cn(memoryPanelStyles.chip, !filter && "px-1.5 text-xs")}
        >
          <span className="max-w-40 truncate" title={name ?? labels.all}>
            {name ?? labels.all}
          </span>
          {filter && (
            <span className="hidden text-xs tabular-nums @min-[360px]/mp:inline">
              {name === null ? total : groups.get(name)?.entries.length}
            </span>
          )}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

interface FilterProps extends CategoryProps {
  query: string | null;
  search: (query: string | null) => void;
}

function useSearchFocus(searching: boolean, search: FilterProps["search"]) {
  const closeFocus = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (searching) input.current?.focus();
    else if (closeFocus.current) trigger.current?.focus();
    closeFocus.current = false;
  }, [searching]);
  function close() {
    closeFocus.current = true;
    search(null);
  }
  return { close, trigger, input };
}

function SearchBox({
  input,
  query,
  search,
  close,
}: {
  input: React.RefObject<HTMLInputElement | null>;
  query: string;
  search: (query: string | null) => void;
  close: () => void;
}) {
  const labels = useMemoryLabels();
  return (
    <div data-slot="memory-panel-search" className="px-3 pt-1 pb-3">
      <div className="flex min-h-7 items-center gap-2 rounded-md bg-muted pl-2 text-muted-foreground focus-within:ring-1 focus-within:ring-ring">
        <Search size={14} aria-hidden className="shrink-0" />
        <input
          ref={input}
          className={memoryPanelStyles.input}
          aria-label={labels.search}
          placeholder={labels.search}
          value={query}
          onChange={(event) => search(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) {
              event.stopPropagation();
              close();
            }
          }}
        />
        <button
          type="button"
          aria-label={labels.closeSearch}
          onClick={close}
          className={memoryPanelStyles.icon}
        >
          <X size={14} aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function MemoryFilter({ query, search, ...options }: FilterProps) {
  const labels = useMemoryLabels();
  const { close, trigger, input } = useSearchFocus(query !== null, search);
  if (query !== null)
    return <SearchBox input={input} query={query} search={search} close={close} />;
  return (
    <div
      data-slot="memory-panel-filter"
      className="flex min-w-0 items-center gap-1 px-2.5 pb-2 pl-3"
    >
      <Categories {...options} />
      <button
        ref={trigger}
        className={memoryPanelStyles.icon}
        type="button"
        aria-label={labels.search}
        onClick={() => search("")}
      >
        <Search size={14} aria-hidden />
      </button>
    </div>
  );
}

interface EditorProps {
  initial?: string;
  cancel: () => void;
  save: (text: string) => void;
  children: ReactNode;
}

function useDraftArea() {
  const area = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = area.current!;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  useLayoutEffect(() => {
    const el = area.current!;
    el.style.height = "auto";
    el.style.height = `${Math.max(20, el.scrollHeight)}px`;
  });
  return area;
}

export function MemoryEditor({ initial, cancel, save, children }: EditorProps) {
  const labels = useMemoryLabels();
  const [draft, setDraft] = useState(initial ?? "");
  const area = useDraftArea();
  const text = draft.trim();
  return (
    <>
      <textarea
        ref={area}
        rows={1}
        className={cn(
          memoryPanelStyles.input,
          "max-h-40 resize-none rounded-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        )}
        aria-label={initial === undefined ? labels.newMemory : labels.editMemory}
        placeholder={labels.draftPlaceholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape") {
            event.stopPropagation();
            cancel();
          }
          if (event.key !== "Enter" || event.shiftKey) return;
          event.preventDefault();
          if (text) save(text);
        }}
      />
      <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1">
        {children}
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className={memoryPanelStyles.button} onClick={cancel}>
            {labels.cancel}
          </button>
          <button
            type="button"
            className={memoryPanelStyles.save}
            disabled={!text}
            onClick={() => save(text)}
          >
            {labels.save}
          </button>
        </div>
      </div>
    </>
  );
}
