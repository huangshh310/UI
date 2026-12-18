"use client";

import { type KeyboardEvent, useRef } from "react";
import { formatAllowButtonLabel, formatScopeLabel } from "./permission-request.logic.js";
import type { PermissionRisk, PermissionScope } from "./permission-request.types.js";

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
  onScopeChange: (scope: PermissionScope) => void;
}) {
  const { scopes, activeScope, duration, onScopeChange } = props;
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  if (scopes.length <= 1) return null;

  return (
    <div data-slot="permission-request-scopes" role="radiogroup" aria-label="授权时长">
      {scopes.map((item, idx) => {
        const checked = item === activeScope;
        return (
          <button
            key={item}
            ref={(node) => {
              btnRefs.current[idx] = node;
            }}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 授权时长分段控件采用自定义按钮单选组
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            data-slot="permission-request-scope"
            data-scope={item}
            onClick={() => onScopeChange(item)}
            onKeyDown={(e) => stepScopeRadio(e, idx, scopes, onScopeChange, btnRefs)}
          >
            {formatScopeLabel(item, duration)}
          </button>
        );
      })}
    </div>
  );
}

export function PermissionAnswerControls(props: {
  scopes: readonly PermissionScope[];
  activeScope: PermissionScope;
  duration: number;
  risk: PermissionRisk;
  onScopeChange: (scope: PermissionScope) => void;
  onDeny: () => void;
  onAllow: () => void;
}) {
  const { scopes, activeScope, duration, risk, onScopeChange, onDeny, onAllow } = props;
  const allowText = formatAllowButtonLabel(activeScope, duration);

  return (
    <div data-slot="permission-request-answer">
      <ScopeRadioStrip
        scopes={scopes}
        activeScope={activeScope}
        duration={duration}
        onScopeChange={onScopeChange}
      />
      {risk === "destructive" && (
        <p className="-mt-1.5 m-0 text-[11px] leading-4" style={{ color: "var(--pr-muted)" }}>
          破坏性操作不支持永久允许
        </p>
      )}
      <div data-slot="permission-request-buttons">
        <button type="button" data-slot="permission-request-btn" onClick={onDeny}>
          <span>拒绝</span>
          <kbd data-slot="permission-request-kbd">Esc</kbd>
        </button>
        <button
          type="button"
          data-slot="permission-request-btn"
          data-primary="true"
          onClick={onAllow}
        >
          <span key={activeScope} data-slot="permission-request-btn-label">
            {allowText}
          </span>
          <kbd data-slot="permission-request-kbd">↵</kbd>
        </button>
      </div>
    </div>
  );
}
