import type { ReactNode } from "react";
import { useId } from "react";
import { maskApiKey } from "./integration-settings.a-helpers.js";
import type { IntegrationSettingsLabels } from "./integration-settings.types.js";
import { IS_CLS, isDomainShellClass, isKeyBarClass } from "./integration-settings.variants.js";

function SvgIcon({
  size = 14,
  strokeWidth = 1.8,
  slot,
  children,
}: {
  size?: number;
  strokeWidth?: number;
  slot?: string;
  children: ReactNode;
}) {
  return (
    <svg
      data-slot={slot}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const KeyIcon = () => (
  <SvgIcon size={15}>
    <circle cx="7.5" cy="15.5" r="4.5" />
    <path d="m11 12 8.5-8.5" />
    <path d="m16 7 2.5 2.5" />
    <path d="m18.5 4.5 2 2" />
  </SvgIcon>
);

const EyeIcon = ({ hidden }: { hidden: boolean }) => (
  <SvgIcon>
    {hidden ? (
      <>
        <path d="M9.9 5.3A9.8 9.8 0 0 1 12 5.1c6 0 9.5 6.9 9.5 6.9a17.4 17.4 0 0 1-3.3 4.3" />
        <path d="M6.6 6.7A17.7 17.7 0 0 0 2.5 12s3.5 6.9 9.5 6.9a9.6 9.6 0 0 0 4.8-1.3" />
        <path d="M14.1 14.1a2.8 2.8 0 0 1-4.2-4.2" />
        <path d="m3 3 18 18" />
      </>
    ) : (
      <>
        <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.8" />
      </>
    )}
  </SvgIcon>
);

const CopyIcon = () => (
  <SvgIcon>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </SvgIcon>
);

const CheckIcon = () => (
  <SvgIcon strokeWidth={2.1}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </SvgIcon>
);

const SpinnerIcon = () => (
  <SvgIcon size={12} strokeWidth={2.2} slot="is-spinner">
    <path d="M21 12a9 9 0 1 1-6.22-8.56" />
  </SvgIcon>
);

export interface ApiKeySectionProps {
  apiKey: string;
  revealed: boolean;
  freshKey: boolean;
  generating: boolean;
  copied: boolean;
  disabled: boolean;
  labels: IntegrationSettingsLabels;
  onGenerate: () => void;
  onToggleReveal: () => void;
  onCopy: () => void;
}

function ApiKeyBar(p: ApiKeySectionProps) {
  const toggleText = p.revealed ? p.labels.hideKey : p.labels.showKey;
  const copyText = p.copied ? p.labels.keyCopied : p.labels.copyKey;
  return (
    <div className={isKeyBarClass(p.freshKey && p.revealed)} data-slot="is-key-bar">
      <code className={IS_CLS.keyCode} data-slot="is-key-value">
        {p.revealed ? p.apiKey : maskApiKey(p.apiKey)}
      </code>
      <button
        type="button"
        className={IS_CLS.keyIconBtn}
        aria-label={toggleText}
        title={toggleText}
        disabled={p.disabled}
        onClick={p.onToggleReveal}
      >
        <EyeIcon hidden={p.revealed} />
      </button>
      <button
        type="button"
        className={IS_CLS.keyIconBtn}
        aria-label={copyText}
        title={copyText}
        disabled={p.disabled}
        onClick={p.onCopy}
      >
        {p.copied ? <CheckIcon /> : <CopyIcon />}
      </button>
      <button
        type="button"
        className={IS_CLS.regenBtn}
        disabled={p.disabled || p.generating}
        onClick={p.onGenerate}
      >
        {p.generating ? <SpinnerIcon /> : null}
        <span>{p.labels.regenerateKey}</span>
      </button>
    </div>
  );
}

export function ApiKeySection(p: ApiKeySectionProps) {
  const showNotice = Boolean(p.apiKey) && (p.revealed || p.copied);
  return (
    <div className={IS_CLS.section} data-slot="is-api-key-section">
      <span className={IS_CLS.label}>{p.labels.apiKey}</span>
      {!p.apiKey ? (
        <button
          type="button"
          className={IS_CLS.generateBtn}
          disabled={p.disabled || p.generating}
          onClick={p.onGenerate}
        >
          <span data-slot={p.generating ? "is-shimmer" : undefined}>
            {p.generating ? p.labels.generatingKey : p.labels.generateKey}
          </span>
          <KeyIcon />
        </button>
      ) : (
        <ApiKeyBar {...p} />
      )}
      {showNotice ? (
        <output className={IS_CLS.keyNotice} data-slot="is-key-notice">
          {p.copied ? p.labels.keyCopied : p.labels.keyShownOnce}
        </output>
      ) : null}
    </div>
  );
}

export interface SiteAddressSectionProps {
  value: string;
  valid: boolean;
  invalid: boolean;
  siteHint?: string;
  disabled: boolean;
  labels: IntegrationSettingsLabels;
  onChange: (next: string) => void;
}

function SiteHintMessage({
  descId,
  invalid,
  errorText,
  siteHint,
}: {
  descId: string;
  invalid: boolean;
  errorText: string;
  siteHint?: string;
}) {
  if (invalid) {
    return (
      <p id={descId} role="alert" className={IS_CLS.error} data-slot="is-domain-error">
        {errorText}
      </p>
    );
  }
  if (!siteHint) return null;
  return (
    <p id={descId} className={IS_CLS.hint}>
      {siteHint}
    </p>
  );
}

export function SiteAddressSection(p: SiteAddressSectionProps) {
  const inputId = useId();
  const descId = useId();
  const hasDesc = p.invalid || Boolean(p.siteHint);
  return (
    <div className={IS_CLS.section} data-slot="is-site-section">
      <label htmlFor={inputId} className={IS_CLS.label}>
        {p.labels.siteAddress}
      </label>
      <div className={isDomainShellClass(p.invalid)} data-invalid={p.invalid || undefined}>
        <span className={IS_CLS.domainPrefix} aria-hidden="true">
          https://
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={p.value}
          placeholder={p.labels.sitePlaceholder}
          disabled={p.disabled}
          aria-invalid={p.invalid || undefined}
          aria-describedby={hasDesc ? descId : undefined}
          className={IS_CLS.domainInput}
          onChange={(event) => p.onChange(event.target.value)}
        />
        {p.valid ? (
          <span className={IS_CLS.domainValidMark} data-slot="is-domain-valid">
            <CheckIcon />
          </span>
        ) : null}
      </div>
      <SiteHintMessage
        descId={descId}
        invalid={p.invalid}
        errorText={p.labels.siteError}
        siteHint={p.siteHint}
      />
    </div>
  );
}
