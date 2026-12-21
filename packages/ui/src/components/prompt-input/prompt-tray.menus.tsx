/**
 * PromptTray 的 `+` 模式/文件/开关浮层菜单与分组模型选择器菜单。
 */
import { cn } from "@matt-ui/utils";
import { Globe, Lightbulb, Paperclip, Search } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { usePtFloatingPosition, type PtFloatingPos } from "./prompt-tray.hooks.js";
import { ptFilterModes, ptMatchesQuery } from "./prompt-tray.model.js";
import type { PromptTrayLabels, PromptTrayMode } from "./prompt-tray.types.js";
import {
  ptMenuItem,
  ptPopover,
  ptSwitchTrackOff,
  ptSwitchTrackOn,
} from "./prompt-tray.variants.js";

interface SwitchRowProps {
  icon: "web" | "think";
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function MenuSwitchRow({ icon, label, checked, onToggle }: SwitchRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={ptMenuItem}
      onClick={onToggle}
    >
      <span className="flex min-w-0 items-center gap-2">
        {icon === "web" ? (
          <Globe
            aria-hidden="true"
            className={cn(
              "h-4 w-4 shrink-0",
              checked ? "text-trail-strong" : "text-muted-foreground",
            )}
          />
        ) : (
          <Lightbulb
            aria-hidden="true"
            className={cn(
              "h-4 w-4 shrink-0",
              checked ? "text-trail-strong" : "text-muted-foreground",
            )}
          />
        )}
        <span className="truncate">{label}</span>
      </span>
      <span aria-hidden="true" className={checked ? ptSwitchTrackOn : ptSwitchTrackOff}>
        <span
          className={cn(
            "inline-block h-3 w-3 rounded-full bg-card shadow-2xs transition-transform",
            checked ? "translate-x-3.5" : "translate-x-0.5",
          )}
        />
      </span>
    </button>
  );
}

interface ModeOptionsProps {
  modes: readonly PromptTrayMode[];
  activeModeId: string | null;
  onSelectMode: (modeId: string) => void;
}

function ModeOptionsList({ modes, activeModeId, onSelectMode }: ModeOptionsProps) {
  if (modes.length === 0) return null;
  return (
    <div className="flex flex-col gap-0.5">
      {modes.map((mode) => (
        <button
          key={mode.id}
          type="button"
          className={cn(ptMenuItem, activeModeId === mode.id && "bg-muted")}
          onClick={() => onSelectMode(mode.id)}
        >
          <span className="flex min-w-0 items-center gap-2">
            {mode.icon && (
              <span
                aria-hidden="true"
                className="inline-flex h-4 w-4 shrink-0 items-center justify-center"
                style={mode.color ? { color: mode.color } : undefined}
              >
                {mode.icon}
              </span>
            )}
            <span className="shrink-0 font-medium">{mode.label}</span>
            {mode.note && (
              <span className="truncate text-xs text-muted-foreground">{mode.note}</span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

export function ptToFloatingStyle(pos: PtFloatingPos | null): CSSProperties {
  if (!pos) return { left: -9999, top: -9999, opacity: 0, pointerEvents: "none" };
  return {
    left: pos.left,
    top: pos.top,
    bottom: pos.bottom,
  };
}

export function ptRenderInPortal(node: ReactNode): ReactNode {
  if (typeof document === "undefined") return null;
  return createPortal(node, document.body);
}

export interface PromptTrayPlusMenuProps {
  id: string;
  anchorRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
  modes: readonly PromptTrayMode[];
  activeModeId: string | null;
  web: boolean;
  think: boolean;
  labels: PromptTrayLabels;
  onSelectMode: (modeId: string) => void;
  onTriggerFiles: () => void;
  onToggleWeb: () => void;
  onToggleThink: () => void;
  onClose: () => void;
}

interface PlusUtilitiesProps {
  query: string;
  web: boolean;
  think: boolean;
  hasModesAbove: boolean;
  labels: PromptTrayLabels;
  onTriggerFiles: () => void;
  onToggleWeb: () => void;
  onToggleThink: () => void;
}

function PlusMenuUtilities(props: PlusUtilitiesProps) {
  const showFiles = ptMatchesQuery(props.query, props.labels.filesAction, "files", "upload");
  const showWeb = ptMatchesQuery(props.query, props.labels.webSearchLabel, "web", "search");
  const showThink = ptMatchesQuery(
    props.query,
    props.labels.extendedThinkingLabel,
    "think",
    "extended",
  );
  if (!showFiles && !showWeb && !showThink) return null;

  return (
    <>
      {props.hasModesAbove && <hr className="my-1 border-0 border-t border-border/70" />}
      {showFiles && (
        <button type="button" className={ptMenuItem} onClick={props.onTriggerFiles}>
          <span className="flex items-center gap-2">
            <Paperclip className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span>{props.labels.filesAction}</span>
          </span>
          <kbd className="font-mono text-[11px] text-muted-foreground">
            {props.labels.filesShortcut}
          </kbd>
        </button>
      )}
      {showWeb && (
        <MenuSwitchRow
          icon="web"
          label={props.labels.webSearchLabel}
          checked={props.web}
          onToggle={props.onToggleWeb}
        />
      )}
      {showThink && (
        <MenuSwitchRow
          icon="think"
          label={props.labels.extendedThinkingLabel}
          checked={props.think}
          onToggle={props.onToggleThink}
        />
      )}
    </>
  );
}

function PlusMenuSearch({
  query,
  placeholder,
  onChange,
  onClose,
}: {
  query: string;
  placeholder: string;
  onChange: (value: string) => void;
  onClose: () => void;
}) {
  const searchRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => searchRef.current?.focus(), []);
  return (
    <div className="mb-1 flex items-center gap-2 border-b border-border/70 px-2 pb-1.5">
      <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        ref={searchRef}
        type="text"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            onClose();
          }
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
    </div>
  );
}

export function PromptTrayPlusMenu({ anchorRef, popoverRef, ...props }: PromptTrayPlusMenuProps) {
  const [query, setQuery] = useState("");
  const pos = usePtFloatingPosition(anchorRef, true, "left", 272, 280);
  const filteredModes = ptFilterModes(props.modes, query);
  const hasUtility =
    ptMatchesQuery(query, props.labels.filesAction, "files", "upload") ||
    ptMatchesQuery(query, props.labels.webSearchLabel, "web", "search") ||
    ptMatchesQuery(query, props.labels.extendedThinkingLabel, "think", "extended");

  return ptRenderInPortal(
    <div
      ref={popoverRef}
      id={props.id}
      data-slot="prompt-tray-plus-menu"
      aria-label={props.labels.plusMenuLabel}
      className={ptPopover}
      style={ptToFloatingStyle(pos)}
    >
      <PlusMenuSearch
        query={query}
        placeholder={props.labels.searchPlaceholder}
        onChange={setQuery}
        onClose={props.onClose}
      />
      <ModeOptionsList
        modes={filteredModes}
        activeModeId={props.activeModeId}
        onSelectMode={props.onSelectMode}
      />
      <PlusMenuUtilities
        query={query}
        web={props.web}
        think={props.think}
        hasModesAbove={filteredModes.length > 0}
        labels={props.labels}
        onTriggerFiles={props.onTriggerFiles}
        onToggleWeb={props.onToggleWeb}
        onToggleThink={props.onToggleThink}
      />
      {filteredModes.length === 0 && !hasUtility && (
        <p className="m-0 px-2.5 py-2 text-center text-xs text-muted-foreground">
          {props.labels.noSearchResults}
        </p>
      )}
    </div>,
  );
}
