"use client";

import { type KeyboardEvent, useRef } from "react";
import { formatAllowButtonLabel, formatScopeLabel } from "./permission-request.logic.js";
import type {
  PermissionRequestLabels,
  PermissionRisk,
  PermissionScope,
} from "./permission-request.types.js";

function stepScopeRadio(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  scopes: readonly PermissionScope[],
  onChange: (scope: PermissionScope) => void,
  btnRefs: React.RefObject<(HTMLButtonElement | null)[]>,
) {
  const delta =
    event.key === "ArrowRight" || event.key === "ArrowDown"
      ? 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : 0;
  if (delta === 0 || scopes.length === 0) return;
  event.preventDefault();
  const nextIndex = (index + delta + scopes.length) % scopes.length;
  const next = scopes[nextIndex];
  if (!next) return;
  onChange(next);
  btnRefs.current[nextIndex]?.focus();
}

function ScopeRadioStrip(props: {
  scopes: readonly PermissionScope[];
  activeScope: PermissionScope;
  duration: number;
  disabled?: boolean;
  labels: PermissionRequestLabels;
  onScopeChange: (scope: PermissionScope) => void;
}) {
  const { scopes, activeScope, duration, disabled, labels, onScopeChange } = props;
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (scopes.length <= 1) return null;

  return (
    <div data-slot="permission-request-scopes" role="radiogroup" aria-label={labels.scopeGroup}>
      {scopes.map((item, idx) => {
        const checked = item === activeScope;
        return (
          <button
            key={item}
            ref={(node) => {
              btnRefs.current[idx] = node;
            }}
            type="button"
            disabled={disabled}
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 授权时长分段控件采用自定义按钮单选组
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            data-slot="permission-request-scope"
            data-scope={item}
            onClick={() => onScopeChange(item)}
            onKeyDown={(e) => stepScopeRadio(e, idx, scopes, onScopeChange, btnRefs)}
          >
            {formatScopeLabel(item, duration, labels)}
          </button>
        );
      })}
    </div>
  );
}

function AnswerActionButtons({
  activeScope,
  allowText,
  denyText,
  disabled,
  onDeny,
  onAllow,
}: {
  activeScope: PermissionScope;
  allowText: string;
  denyText: string;
  disabled?: boolean;
  onDeny?: () => void;
  onAllow?: () => void;
}) {
  return (
    <div data-slot="permission-request-buttons">
      {onDeny && (
        <button
          type="button"
          disabled={disabled}
          data-slot="permission-request-btn"
          onClick={onDeny}
        >
          <span>{denyText}</span>
          <kbd data-slot="permission-request-kbd">Esc</kbd>
        </button>
      )}
      {onAllow && (
        <button
          type="button"
          disabled={disabled}
          data-slot="permission-request-btn"
          data-primary="true"
          onClick={onAllow}
        >
          <span key={activeScope} data-slot="permission-request-btn-label">
            {allowText}
          </span>
          <kbd data-slot="permission-request-kbd">↵</kbd>
        </button>
      )}
    </div>
  );
}

interface PermissionAnswerControlsProps {
  scopes: readonly PermissionScope[];
  activeScope: PermissionScope;
  duration: number;
  risk: PermissionRisk;
  disabled?: boolean;
  labels: PermissionRequestLabels;
  onScopeChange: (scope: PermissionScope) => void;
  onDeny?: () => void;
  onAllow?: () => void;
}

export function PermissionAnswerControls(props: PermissionAnswerControlsProps) {
  const { scopes, activeScope, duration, risk, disabled, labels, onScopeChange, onDeny, onAllow } =
    props;
  if (!onDeny && !onAllow) return null;

  return (
    <div data-slot="permission-request-answer">
      <ScopeRadioStrip
        scopes={scopes}
        activeScope={activeScope}
        duration={duration}
        disabled={disabled}
        labels={labels}
        onScopeChange={onScopeChange}
      />
      {risk === "destructive" && (
        <p className="-mt-1.5 m-0 text-[11px] leading-4" style={{ color: "var(--pr-muted)" }}>
          {labels.destructiveHint}
        </p>
      )}
      <AnswerActionButtons
        activeScope={activeScope}
        allowText={formatAllowButtonLabel(activeScope, duration, labels)}
        denyText={labels.deny}
        disabled={disabled}
        onDeny={onDeny}
        onAllow={onAllow}
      />
    </div>
  );
}
