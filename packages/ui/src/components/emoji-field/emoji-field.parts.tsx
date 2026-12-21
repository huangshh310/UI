/**
 * EmojiField 的界面子部件：搜索栏、滑动胶囊分组页签、居中信息栏、消息输入栏与飞行覆盖层。
 */
import { cn } from "@matt-ui/utils";
import { Search } from "lucide-react";
import { type CSSProperties, type RefObject, useLayoutEffect, useRef, useState } from "react";
import type { EfFlightItem } from "./emoji-field.flight.js";
import type { EmojiFieldGroup, EmojiFieldLabels } from "./emoji-field.types.js";
import {
  EF_COMPOSER_INPUT_CLASS,
  EF_COMPOSER_SHELL_CLASS,
  EF_SEARCH_INPUT_CLASS,
  EF_SEARCH_LABEL_CLASS,
  EF_SEND_BTN_CLASS,
  EF_TAB_ACTIVE_CLASS,
  EF_TAB_BASE_CLASS,
  EF_TAB_IDLE_CLASS,
  EF_TAB_LIST_CLASS,
} from "./emoji-field.variants.js";

export const EfSearchBar = ({
  query,
  matchCount,
  disabled,
  labels,
  onQueryChange,
}: {
  query: string;
  matchCount: number | null;
  disabled: boolean;
  labels: EmojiFieldLabels;
  onQueryChange: (next: string) => void;
}) => (
  <div className="px-4 pt-4">
    <label className={EF_SEARCH_LABEL_CLASS}>
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={query}
        disabled={disabled}
        placeholder={labels.searchPlaceholder}
        aria-label={labels.searchPlaceholder}
        onChange={(event) => onQueryChange(event.target.value)}
        className={EF_SEARCH_INPUT_CLASS}
      />
      {matchCount !== null && (
        <span
          aria-live="polite"
          className="shrink-0 font-sans text-[13px] tabular-nums text-muted-foreground"
        >
          {matchCount === 0 ? labels.nothingFound : labels.foundCount(matchCount)}
        </span>
      )}
    </label>
  </div>
);

const useEfTabPill = (
  btnRefs: RefObject<Map<string, HTMLButtonElement>>,
  activeGroupId: string | null,
) => {
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const update = () => {
      const btn = activeGroupId ? btnRefs.current.get(activeGroupId) : null;
      setPill(btn ? { left: btn.offsetLeft, width: btn.offsetWidth } : null);
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
    };
  }, [activeGroupId, btnRefs]);

  return pill;
};

export const EfCategoryTabs = ({
  groups,
  activeGroupId,
  disabled,
  ariaLabel,
  onSelectGroup,
}: {
  groups: EmojiFieldGroup[];
  activeGroupId: string | null;
  disabled: boolean;
  ariaLabel: string;
  onSelectGroup: (groupId: string) => void;
}) => {
  const btnRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pill = useEfTabPill(btnRefs, activeGroupId);

  return (
    <div role="tablist" aria-label={ariaLabel} className={EF_TAB_LIST_CLASS}>
      {pill && (
        <span
          aria-hidden="true"
          style={{ width: `${pill.width}px`, transform: `translateX(${pill.left}px)` }}
          className="pointer-events-none absolute top-0 bottom-0 left-0 rounded-full bg-muted transition-[transform,width] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none"
        />
      )}
      {groups.map((group) => {
        const selected = activeGroupId === group.id;
        return (
          <button
            key={group.id}
            ref={(node) => {
              if (node) btnRefs.current.set(group.id, node);
              else btnRefs.current.delete(group.id);
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            disabled={disabled}
            onClick={() => onSelectGroup(group.id)}
            className={cn(EF_TAB_BASE_CLASS, selected ? EF_TAB_ACTIVE_CLASS : EF_TAB_IDLE_CLASS)}
          >
            {group.label}
          </button>
        );
      })}
    </div>
  );
};

export const EfFooterMeta = ({ name, groupLabel }: { name?: string; groupLabel?: string }) => (
  <div
    data-slot="emoji-field-meta"
    aria-live="polite"
    className="flex min-h-9 items-center justify-center gap-2 px-4 pt-1 pb-3 text-[14px]"
  >
    <span key={`${name ?? ""}-${groupLabel ?? ""}`} className="matt-ef-meta inline-flex gap-2">
      {name && <span className="font-medium text-foreground">{name}</span>}
      {groupLabel && <span className="text-muted-foreground">{groupLabel}</span>}
    </span>
  </div>
);

interface EfComposerBarProps {
  draft: string;
  disabled: boolean;
  readOnly: boolean;
  labels: EmojiFieldLabels;
  onComposerNode: (node: HTMLInputElement | null) => void;
  onComposerInteract: () => void;
  onDraftChange: (next: string) => void;
  onSend: () => void;
}

export const EfComposerBar = ({
  draft,
  disabled,
  readOnly,
  labels,
  onComposerNode,
  onComposerInteract,
  onDraftChange,
  onSend,
}: EfComposerBarProps) => (
  <div className="px-4 pb-4">
    <div className={EF_COMPOSER_SHELL_CLASS}>
      <input
        ref={onComposerNode}
        type="text"
        value={draft}
        disabled={disabled}
        readOnly={readOnly}
        placeholder={labels.messagePlaceholder}
        aria-label={labels.messageAriaLabel}
        onFocus={onComposerInteract}
        onClick={onComposerInteract}
        onChange={(event) => {
          onComposerInteract();
          onDraftChange(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            onSend();
          }
        }}
        className={EF_COMPOSER_INPUT_CLASS}
      />
      <button
        type="button"
        data-slot="emoji-field-send"
        disabled={disabled || readOnly || draft.trim().length === 0}
        onClick={onSend}
        className={EF_SEND_BTN_CLASS}
      >
        {labels.send}
      </button>
    </div>
  </div>
);

export const EfFlightLayer = ({ flights }: { flights: EfFlightItem[] }) => {
  if (flights.length === 0) return null;
  return (
    <div
      data-slot="emoji-field-flights"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {flights.map((item) => {
        const style = {
          "--ef-sx": `${item.sx}px`,
          "--ef-sy": `${item.sy}px`,
          "--ef-mx": `${item.mx}px`,
          "--ef-my": `${item.my}px`,
          "--ef-ex": `${item.ex}px`,
          "--ef-ey": `${item.ey}px`,
        } as CSSProperties;
        return (
          <span
            key={item.id}
            style={style}
            className="matt-ef-flyer absolute top-0 left-0 inline-flex size-6 items-center justify-center text-[18px] leading-none text-foreground"
          >
            {item.char}
          </span>
        );
      })}
    </div>
  );
};
