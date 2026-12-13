import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { useId, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { chatOption } from "./chat-composer.variants.js";

export interface ComposerChoice {
  id: string;
  name: string;
  logo?: ReactNode;
  description?: string;
  group?: string;
  checked?: boolean;
  danger?: boolean;
  choose: () => void;
}
interface ComposerListProps {
  label: string;
  choices: readonly ComposerChoice[];
  menu: boolean;
  focusRef: RefObject<HTMLDivElement | null>;
  stacked: boolean;
}
function OptionFace({ choice, stacked }: { choice: ComposerChoice; stacked: boolean }) {
  return (
    <>
      {choice.logo && (
        <span
          aria-hidden
          className="grid size-5 shrink-0 place-items-center text-muted-foreground [&>svg]:size-full"
        >
          {choice.logo}
        </span>
      )}
      <span
        className={cn(
          "flex min-w-0 flex-1 gap-x-3",
          stacked
            ? "flex-col gap-0.5"
            : "items-center @max-[360px]:flex-col @max-[360px]:items-stretch",
        )}
      >
        <bdi className={cn("min-w-0 truncate", choice.danger && "text-destructive")}>
          {choice.name}
        </bdi>
        {choice.description && (
          <span
            className={cn(
              "min-w-0 text-[14px] leading-5 text-muted-foreground",
              !stacked && "truncate @max-[360px]:whitespace-normal",
            )}
          >
            {choice.description}
          </span>
        )}
      </span>
      {choice.checked && <Check aria-hidden size={17} className="shrink-0" />}
    </>
  );
}
function ComposerRow({
  choice,
  menu,
  stacked,
  active,
  id,
  hover,
}: {
  choice: ComposerChoice;
  menu: boolean;
  stacked: boolean;
  active: boolean;
  id: string;
  hover: () => void;
}) {
  return (
    <>
      {choice.group && (
        <div
          aria-hidden
          className="px-[10px] pt-1.5 pb-1 text-[14px] leading-5 text-muted-foreground"
        >
          {choice.group}
        </div>
      )}
      <button
        type="button"
        id={id}
        tabIndex={-1}
        title={choice.name}
        role={menu ? (choice.checked === undefined ? "menuitem" : "menuitemcheckbox") : "option"}
        aria-selected={menu ? undefined : !!choice.checked}
        aria-checked={menu ? choice.checked : undefined}
        data-highlighted={active ? "" : undefined}
        className={cn(chatOption, stacked && "min-h-[58px] items-start py-2")}
        onPointerMove={hover}
        onMouseDown={(e) => e.preventDefault()}
        onClick={choice.choose}
      >
        <OptionFace choice={choice} stacked={stacked} />
      </button>
    </>
  );
}
function nextChoice(key: string, current: number, count: number) {
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "ArrowDown":
      return (current + 1) % count;
    case "ArrowUp":
      return (current + count - 1) % count;
  }
}
export function ComposerPanel({ label, choices, menu, focusRef, stacked }: ComposerListProps) {
  const uid = useId();
  const [cursor, setCursor] = useState(() =>
    menu
      ? 0
      : Math.max(
          0,
          choices.findIndex((c) => c.checked),
        ),
  );
  const active = Math.min(cursor, choices.length - 1);
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choices[active]?.choose();
      return;
    }
    const next = nextChoice(e.key, active, choices.length);
    if (next === undefined) return;
    e.preventDefault();
    setCursor(next);
    document.getElementById(`${uid}-${next}`)?.scrollIntoView?.({ block: "nearest" });
  }
  const list = {
    ref: focusRef,
    tabIndex: -1,
    "aria-label": label,
    "aria-activedescendant": `${uid}-${active}`,
    onKeyDown: navigate,
    className: "outline-none",
  };
  const rows = choices.map((choice, i) => (
    <ComposerRow
      key={choice.id}
      choice={choice}
      menu={menu}
      stacked={stacked}
      active={i === active}
      id={`${uid}-${i}`}
      hover={() => setCursor(i)}
    />
  ));
  return (
    <div role={menu ? "menu" : "listbox"} {...list}>
      {rows}
    </div>
  );
}
