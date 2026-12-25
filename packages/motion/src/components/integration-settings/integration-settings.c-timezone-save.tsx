import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { IntegrationSettingsLabels } from "./integration-settings.types.js";
import { IS_CLS, isCollapseGridClass, isTzOptionClass } from "./integration-settings.variants.js";

const ClockIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-muted-foreground"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 1.8" />
  </svg>
);

const SearchIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-muted-foreground"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const SignalCheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0 text-signal"
    aria-hidden="true"
  >
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

function useMenuDismiss(
  open: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>,
  triggerRef: React.RefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, containerRef, triggerRef, onClose]);
}

interface TimeZonePopoverProps {
  menuId: string;
  value: string;
  timeZones: readonly string[];
  labels: IntegrationSettingsLabels;
  onPick: (tz: string) => void;
}

function TimeZonePopover({ menuId, value, timeZones, labels, onPick }: TimeZonePopoverProps) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    searchRef.current?.focus();
  }, []);
  const filtered = useMemo(() => {
    const kw = query.trim().toLowerCase();
    return kw ? timeZones.filter((tz) => tz.toLowerCase().includes(kw)) : timeZones;
  }, [timeZones, query]);

  return (
    <div id={menuId} className={IS_CLS.tzPopover} data-slot="is-tz-popover">
      <div className={IS_CLS.tzSearchWrap}>
        <SearchIcon />
        <input
          ref={searchRef}
          type="text"
          value={query}
          placeholder={labels.timeZoneSearch}
          aria-label={labels.timeZoneSearch}
          className={IS_CLS.tzSearchInput}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {filtered.length > 0 ? (
        <ul className={IS_CLS.tzList} data-slot="is-tz-list">
          {filtered.map((tz) => {
            const selected = tz === value;
            return (
              <li key={tz}>
                <button
                  type="button"
                  aria-pressed={selected}
                  className={isTzOptionClass(selected)}
                  onClick={() => onPick(tz)}
                >
                  <span className="truncate">{tz}</span>
                  {selected ? <SignalCheckIcon /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={IS_CLS.tzEmpty}>{labels.timeZoneEmpty}</p>
      )}
    </div>
  );
}

export interface TimeZoneSectionProps {
  value: string;
  timeZones: readonly string[];
  open: boolean;
  disabled: boolean;
  labels: IntegrationSettingsLabels;
  onOpenChange: (open: boolean) => void;
  onSelect: (next: string) => void;
}

export function TimeZoneSection(p: TimeZoneSectionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const labelId = useId();
  const valueId = useId();
  const menuId = useId();
  const closeMenu = () => p.onOpenChange(false);
  useMenuDismiss(p.open, containerRef, triggerRef, closeMenu);
  const handlePick = (tz: string) => {
    p.onSelect(tz);
    closeMenu();
    triggerRef.current?.focus();
  };
  return (
    <div className={IS_CLS.section} data-slot="is-timezone-section">
      <span id={labelId} className={IS_CLS.label}>
        {p.labels.timeZone}
      </span>
      <div ref={containerRef} className={IS_CLS.tzWrap}>
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={p.open}
          aria-controls={menuId}
          aria-labelledby={`${labelId} ${valueId}`}
          disabled={p.disabled}
          className={IS_CLS.tzTrigger}
          onClick={() => p.onOpenChange(!p.open)}
        >
          <span id={valueId} className="truncate">
            {p.value}
          </span>
          <ClockIcon />
        </button>
        {p.open ? (
          <TimeZonePopover
            menuId={menuId}
            value={p.value}
            timeZones={p.timeZones}
            labels={p.labels}
            onPick={handlePick}
          />
        ) : null}
      </div>
    </div>
  );
}

export interface UnsavedSaveBarProps {
  visible: boolean;
  saving: boolean;
  invalid: boolean;
  disabled: boolean;
  labels: IntegrationSettingsLabels;
  onDiscard: () => void;
  onSave: () => void;
}

export function UnsavedSaveBar(p: UnsavedSaveBarProps) {
  return (
    <div
      className={isCollapseGridClass(p.visible)}
      data-slot="is-save-bar-wrap"
      data-open={p.visible || undefined}
    >
      <div className="min-h-0 overflow-hidden" inert={!p.visible || undefined}>
        <div className={IS_CLS.saveBar} data-slot="is-save-bar">
          <output className={IS_CLS.saveStatus}>
            <span className={IS_CLS.saveDot} aria-hidden="true" />
            <span>{p.labels.unsavedChanges}</span>
          </output>
          <div className={IS_CLS.saveActions}>
            <button
              type="button"
              className={IS_CLS.discardBtn}
              disabled={p.disabled || p.saving}
              onClick={p.onDiscard}
            >
              {p.labels.discard}
            </button>
            <button
              type="button"
              className={IS_CLS.saveBtn}
              disabled={p.disabled || p.saving || p.invalid}
              onClick={p.onSave}
            >
              {p.saving ? p.labels.saving : p.labels.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
