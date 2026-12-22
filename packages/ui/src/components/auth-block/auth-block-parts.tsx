"use client";

/**
 * AuthBlock 内部子区块：SSO 入口与凭据表单。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, KeyRound, Lock, Mail } from "lucide-react";
import { useId, type FormEvent, type ReactNode } from "react";
import { Button } from "../button/index.js";
import { LockInput } from "../lock-input/index.js";
import type { AuthBlockLabels, AuthSsoProvider } from "./auth-block.types.js";

export const DEFAULT_AUTH_BLOCK_LABELS: AuthBlockLabels = {
  loginTitle: (brandName) => (brandName ? `登录 ${brandName}` : "登录账号"),
  signupTitle: (brandName) => (brandName ? `创建 ${brandName} 账号` : "创建账号"),
  loginDescription: "使用工作邮箱或单点登录进入工作区",
  signupDescription: "填写工作邮箱与密码以创建账号",
  ssoDefaultButton: "使用企业单点登录（SSO）",
  orEmailSeparator: "或使用邮箱",
  emailLabel: "工作邮箱",
  emailPlaceholder: "name@company.com",
  passwordLabel: "密码",
  passwordPlaceholder: "输入访问密码",
  forgotPassword: "忘记密码？",
  loginSubmit: "立即登录",
  signupSubmit: "创建工作区账号",
  noAccountPrompt: "还没有账号？",
  hasAccountPrompt: "已有工作区账号？",
  switchToSignup: "注册新账号",
  switchToLogin: "返回登录",
};

export interface CredentialsFormProps {
  isLogin: boolean;
  compact: boolean;
  email: string;
  password: string;
  error?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required: boolean;
  showForgotPassword?: boolean;
  labels: AuthBlockLabels;
  onEmailChange: (next: string) => void;
  onPasswordChange: (next: string) => void;
  onForgotPassword?: () => void;
  onSubmit: (event: FormEvent) => void;
}

const ForgotPasswordButton = ({
  label,
  disabled,
  onClick,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className="cursor-pointer rounded-sm border-0 bg-transparent p-0 font-sans text-xs font-medium text-muted-foreground underline-offset-4 transition-colors outline-none hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
  >
    {label}
  </button>
);

const AuthErrorBanner = ({ id, message }: { id: string; message: ReactNode }) => (
  <div
    id={id}
    role="alert"
    data-slot="auth-block-error"
    className="flex items-start gap-2 rounded-xl border border-solid border-destructive/40 bg-destructive/8 px-3 py-2.5 text-xs leading-relaxed text-destructive dark:border-destructive dark:bg-destructive/15"
  >
    <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
    <span>{message}</span>
  </div>
);

interface CredentialFieldBaseProps {
  size: "sm" | "md";
  value: string;
  errorId?: string;
  invalid: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required: boolean;
  labels: AuthBlockLabels;
  onChange: (next: string) => void;
}

const EmailCredentialField = (p: CredentialFieldBaseProps) => (
  <LockInput
    label={p.labels.emailLabel}
    type="email"
    autoComplete="email"
    required={p.required}
    disabled={p.disabled}
    readOnly={p.readOnly}
    size={p.size}
    value={p.value}
    onChange={(event) => p.onChange(event.target.value)}
    placeholder={p.labels.emailPlaceholder}
    prefix={<Mail aria-hidden="true" className="size-4" />}
    aria-describedby={p.errorId}
    containerClassName="max-w-none"
  />
);

const PasswordCredentialField = (
  p: CredentialFieldBaseProps & {
    isLogin: boolean;
    showForgotPassword?: boolean;
    onForgotPassword?: () => void;
  },
) => {
  const canForgot = p.isLogin && p.showForgotPassword !== false && Boolean(p.onForgotPassword);
  return (
    <LockInput
      label={p.labels.passwordLabel}
      type="password"
      autoComplete={p.isLogin ? "current-password" : "new-password"}
      required={p.required}
      disabled={p.disabled}
      readOnly={p.readOnly}
      revealable
      size={p.size}
      value={p.value}
      onChange={(event) => p.onChange(event.target.value)}
      placeholder={p.labels.passwordPlaceholder}
      prefix={<Lock aria-hidden="true" className="size-4" />}
      aria-describedby={p.errorId}
      labelExtra={
        canForgot && p.onForgotPassword ? (
          <ForgotPasswordButton
            label={p.labels.forgotPassword}
            disabled={p.disabled}
            onClick={p.onForgotPassword}
          />
        ) : undefined
      }
      containerClassName="max-w-none"
    />
  );
};

export const CredentialsForm = (p: CredentialsFormProps) => {
  const errorId = useId();
  const fieldSize: "sm" | "md" = p.compact ? "sm" : "md";
  const hasError = Boolean(p.error);
  const shared = {
    size: fieldSize,
    errorId: hasError ? errorId : undefined,
    invalid: hasError,
    disabled: p.disabled,
    readOnly: p.readOnly,
    required: p.required,
    labels: p.labels,
  };

  return (
    <form
      data-slot="auth-block-form"
      onSubmit={p.onSubmit}
      className={cn("flex flex-col", p.compact ? "gap-3" : "gap-3.5")}
    >
      {p.error && <AuthErrorBanner id={errorId} message={p.error} />}
      <EmailCredentialField {...shared} value={p.email} onChange={p.onEmailChange} />
      <PasswordCredentialField
        {...shared}
        isLogin={p.isLogin}
        value={p.password}
        showForgotPassword={p.showForgotPassword}
        onForgotPassword={p.onForgotPassword}
        onChange={p.onPasswordChange}
      />
      <Button
        type="submit"
        variant="primary"
        size={p.compact ? "md" : "lg"}
        loading={p.loading}
        disabled={p.disabled || p.readOnly}
        className="mt-1.5 w-full rounded-xl"
      >
        {p.isLogin ? p.labels.loginSubmit : p.labels.signupSubmit}
      </Button>
    </form>
  );
};

interface SsoActionGroupProps {
  providers?: AuthSsoProvider[];
  compact: boolean;
  disabled?: boolean;
  defaultLabel: string;
  onSsoClick: (providerId?: string) => void;
}

const DefaultSsoButton = ({
  size,
  disabled,
  label,
  onClick,
}: {
  size: "md" | "lg";
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) => (
  <div data-slot="auth-block-sso">
    <Button
      type="button"
      variant="outline"
      size={size}
      disabled={disabled}
      className="w-full rounded-xl border-border/80 text-sm dark:border-white/10"
      onClick={onClick}
    >
      <KeyRound aria-hidden="true" className="size-4 text-muted-foreground" />
      <span>{label}</span>
    </Button>
  </div>
);

export const SsoActionGroup = ({
  providers,
  compact,
  disabled,
  defaultLabel,
  onSsoClick,
}: SsoActionGroupProps) => {
  if (providers && providers.length === 0) return null;
  const size = compact ? "md" : "lg";
  if (!providers) {
    return (
      <DefaultSsoButton
        size={size}
        disabled={disabled}
        label={defaultLabel}
        onClick={() => onSsoClick("sso")}
      />
    );
  }
  const cols = providers.length === 2 ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2";
  return (
    <div data-slot="auth-block-sso" className={cn("grid gap-2", cols)}>
      {providers.map((provider) => (
        <Button
          key={provider.id}
          type="button"
          variant="outline"
          size={size}
          disabled={disabled}
          className="w-full rounded-xl border-border/80 text-xs dark:border-white/10"
          onClick={() => onSsoClick(provider.id)}
        >
          {provider.icon}
          <span className="truncate">{provider.label}</span>
        </Button>
      ))}
    </div>
  );
};
