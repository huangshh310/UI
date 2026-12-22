// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AuthBlock：由 Card、LockInput、Separator 与 Button 组合而成的登录/注册认证区块。
 */

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LockInput } from "@/components/ui/lock-input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { AlertCircle, KeyRound, Lock, Mail, Shield } from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const authCardVariants = cva(
  "w-full border border-solid transition-shadow duration-(--ui-duration-fast)",
  {
    variants: {
      variant: {
        default: "border-border/80 bg-card shadow-sm dark:border-white/10",
        elevated:
          "border-border/80 bg-card shadow-lg dark:border-white/12 dark:shadow-[0_18px_40px_rgba(0,0,0,0.45)]",
        subtle: "border-border/70 bg-secondary/35 shadow-none dark:border-white/10 dark:bg-card/80",
      },
      compact: {
        true: "max-w-[360px]",
        false: "max-w-[400px]",
      },
    },
    defaultVariants: {
      variant: "default",
      compact: false,
    },
  },
);

export const authSplitFrameVariants = cva(
  "grid w-full max-w-4xl grid-cols-1 gap-4 rounded-[24px] border border-solid md:grid-cols-2",
  {
    variants: {
      variant: {
        default: "border-border/80 bg-card shadow-sm dark:border-white/10",
        elevated:
          "border-border/80 bg-card shadow-lg dark:border-white/12 dark:shadow-[0_20px_48px_rgba(0,0,0,0.45)]",
        subtle: "border-border/70 bg-secondary/30 shadow-none dark:border-white/10 dark:bg-card/80",
      },
      compact: {
        true: "p-2.5",
        false: "p-3.5",
      },
    },
    defaultVariants: {
      variant: "default",
      compact: false,
    },
  },
);

export const authShowcaseVariants = cva(
  "flex flex-col justify-between gap-7 rounded-[18px] border border-solid border-border/80 bg-secondary/45 dark:border-white/10 dark:bg-white/[0.03]",
  {
    variants: {
      compact: {
        true: "p-5",
        false: "p-7",
      },
    },
    defaultVariants: {
      compact: false,
    },
  },
);
export type AuthMode = "login" | "signup";
export type AuthLayout = "card" | "split";
export type AuthBlockVariant = "default" | "elevated" | "subtle";

export interface AuthSsoProvider {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface AuthShowcaseMetric {
  label: string;
  value: ReactNode;
}

export interface AuthPayload {
  mode: AuthMode;
  email: string;
  password: string;
}

/** AuthBlock 内部生成的全部用户可见文案；含变量的文案为函数 */
export interface AuthBlockLabels {
  loginTitle: (brandName?: string) => string;
  signupTitle: (brandName?: string) => string;
  loginDescription: string;
  signupDescription: string;
  ssoDefaultButton: string;
  orEmailSeparator: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  forgotPassword: string;
  loginSubmit: string;
  signupSubmit: string;
  noAccountPrompt: string;
  hasAccountPrompt: string;
  switchToSignup: string;
  switchToLogin: string;
}

export interface AuthBlockProps extends Omit<ComponentProps<"div">, "onSubmit" | "title"> {
  /** 受控模式 */
  mode?: AuthMode;
  /** 模式切换回调 */
  onModeChange?: (mode: AuthMode) => void;
  /** 默认模式 */
  defaultMode?: AuthMode;
  /** 受控邮箱值 */
  email?: string;
  /** 非受控初始邮箱值 */
  defaultEmail?: string;
  /** 邮箱变化回调 */
  onEmailChange?: (email: string) => void;
  /** 受控密码值 */
  password?: string;
  /** 非受控初始密码值 */
  defaultPassword?: string;
  /** 密码变化回调 */
  onPasswordChange?: (password: string) => void;
  /** 是否允许切换到注册模式，默认 true */
  allowSignup?: boolean;
  /** 布局样式：单卡居中或双栏品牌分屏 */
  layout?: AuthLayout;
  /** 容器视觉变体：标准发丝描边、浮层阴影或柔和内嵌 */
  variant?: AuthBlockVariant;
  /** 紧凑模式，适合弹窗或窄容器内嵌 */
  compact?: boolean;
  /** 品牌名称 */
  brandName?: string;
  /** 副标题或品牌标语；省略时随模式自动切换 */
  tagline?: ReactNode;
  /** 自定义第三方 / 企业单点登录入口列表；传入空数组 [] 或未提供 onSsoClick 时隐藏 SSO 区块 */
  ssoProviders?: AuthSsoProvider[];
  /** split 布局左侧自定义品牌展示槽 */
  showcaseSlot?: ReactNode;
  /** split 布局左侧徽标内容 */
  showcaseBadge?: ReactNode;
  /** split 布局左侧主标题 */
  showcaseTitle?: ReactNode;
  /** split 布局左侧指标卡片列表，由使用者提供 */
  showcaseMetrics?: AuthShowcaseMetric[];
  /** split 布局左下角可选合规或安全说明 */
  complianceNote?: ReactNode;
  /** 登录模式下是否在密码栏右侧显示「忘记密码？」入口（需同时提供 onForgotPassword） */
  showForgotPassword?: boolean;
  /** 表单级错误提示，传入后高亮输入边框并播报 alert */
  error?: ReactNode;
  /** 提交按钮加载状态 */
  loading?: boolean;
  /** 禁用整个认证表单与操作入口 */
  disabled?: boolean;
  /** 只读状态：输入项不可编辑 */
  readOnly?: boolean;
  /** 凭据输入项是否必填，默认 true */
  required?: boolean;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<AuthBlockLabels>;
  /** SSO 登录回调；未提供时不渲染 SSO 入口 */
  onSsoClick?: (providerId?: string) => void;
  /** 点击「忘记密码？」回调；未提供时不渲染该入口 */
  onForgotPassword?: () => void;
  /** 表单提交回调 */
  onSubmit?: (payload: AuthPayload) => void;
}
const DEFAULT_AUTH_BLOCK_LABELS: AuthBlockLabels = {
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

interface CredentialsFormProps {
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

const CredentialsForm = (p: CredentialsFormProps) => {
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

const SsoActionGroup = ({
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
interface BrandShowcaseProps {
  brandName?: string;
  showcaseBadge?: ReactNode;
  showcaseTitle?: ReactNode;
  tagline?: ReactNode;
  showcaseMetrics?: AuthShowcaseMetric[];
  complianceNote?: ReactNode;
  compact: boolean;
}

const ShowcaseMetricsGrid = ({ metrics }: { metrics?: AuthShowcaseMetric[] }) => {
  if (!metrics || metrics.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-3 border-t border-solid border-border/75 pt-5 dark:border-white/10">
      {metrics.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-solid border-border/70 bg-background/80 p-3 dark:border-white/10 dark:bg-card/70"
        >
          <p className="m-0 font-mono text-base font-semibold tracking-tight text-foreground tabular-nums">
            {item.value}
          </p>
          <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">{item.label}</p>
        </div>
      ))}
    </div>
  );
};

const BrandShowcase = ({
  brandName,
  showcaseBadge,
  showcaseTitle,
  tagline,
  showcaseMetrics,
  complianceNote,
  compact,
}: BrandShowcaseProps) => {
  const badge = showcaseBadge ?? brandName;
  const hasFooter = Boolean(showcaseMetrics?.length || complianceNote);
  return (
    <div data-slot="auth-block-showcase" className={authShowcaseVariants({ compact })}>
      <div>
        {badge && (
          <div className="inline-flex items-center gap-2 rounded-full border border-solid border-border/80 bg-background px-3 py-1 font-mono text-[11px] text-muted-foreground dark:border-white/10 dark:bg-card">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
            <span>{badge}</span>
          </div>
        )}
        {showcaseTitle && (
          <p className="m-0 mt-5 text-xl leading-snug font-semibold tracking-[-0.025em] text-foreground">
            {showcaseTitle}
          </p>
        )}
        {tagline && (
          <p className="m-0 mt-2.5 text-xs leading-relaxed text-muted-foreground">{tagline}</p>
        )}
      </div>
      {hasFooter && (
        <div className="flex flex-col gap-4">
          <ShowcaseMetricsGrid metrics={showcaseMetrics} />
          {complianceNote && (
            <p className="m-0 font-mono text-[11px] text-muted-foreground">{complianceNote}</p>
          )}
        </div>
      )}
    </div>
  );
};

const AuthFooter = ({
  isLogin,
  disabled,
  labels,
  onToggle,
}: {
  isLogin: boolean;
  disabled?: boolean;
  labels: AuthBlockLabels;
  onToggle: () => void;
}) => (
  <CardFooter
    muted
    data-slot="auth-block-footer"
    className="justify-center gap-1.5 border-border/80 text-xs text-muted-foreground dark:border-white/10"
  >
    <span>{isLogin ? labels.noAccountPrompt : labels.hasAccountPrompt}</span>
    <button
      type="button"
      disabled={disabled}
      onClick={onToggle}
      className="cursor-pointer rounded-sm border-0 bg-transparent p-0 font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
    >
      {isLogin ? labels.switchToSignup : labels.switchToLogin}
    </button>
  </CardFooter>
);
function nativeDivProps(props: AuthBlockProps): ComponentProps<"div"> {
  const {
    mode: _mode,
    onModeChange: _onModeChange,
    defaultMode: _defaultMode,
    email: _email,
    defaultEmail: _defaultEmail,
    onEmailChange: _onEmailChange,
    password: _password,
    defaultPassword: _defaultPassword,
    onPasswordChange: _onPasswordChange,
    allowSignup: _allowSignup,
    layout: _layout,
    variant: _variant,
    compact: _compact,
    brandName: _brandName,
    tagline: _tagline,
    ssoProviders: _ssoProviders,
    showcaseSlot: _showcaseSlot,
    showcaseBadge: _showcaseBadge,
    showcaseTitle: _showcaseTitle,
    showcaseMetrics: _showcaseMetrics,
    complianceNote: _complianceNote,
    showForgotPassword: _showForgotPassword,
    error: _error,
    loading: _loading,
    disabled: _disabled,
    readOnly: _readOnly,
    required: _required,
    labels: _labels,
    onSsoClick: _onSsoClick,
    onForgotPassword: _onForgotPassword,
    onSubmit: _onSubmit,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const AuthCardHeader = ({
  isLogin,
  brandName,
  tagline,
  compact,
  labels,
}: {
  isLogin: boolean;
  brandName?: string;
  tagline?: ReactNode;
  compact: boolean;
  labels: AuthBlockLabels;
}) => {
  const defaultDesc = isLogin ? labels.loginDescription : labels.signupDescription;
  return (
    <CardHeader
      data-slot="auth-block-header"
      className={cn("items-center text-center", compact && "px-5 pt-5 pb-2")}
    >
      <div className="mb-2 inline-flex size-11 items-center justify-center rounded-2xl border border-solid border-border/80 bg-secondary/70 text-foreground shadow-xs dark:border-white/10 dark:bg-white/[0.05]">
        <Shield aria-hidden="true" className="size-5" />
      </div>
      <CardTitle className="text-lg tracking-[-0.025em]">
        {isLogin ? labels.loginTitle(brandName) : labels.signupTitle(brandName)}
      </CardTitle>
      <CardDescription>{tagline ?? defaultDesc}</CardDescription>
    </CardHeader>
  );
};

const AuthSsoSection = ({
  props,
  compact,
  labels,
}: {
  props: AuthBlockProps;
  compact: boolean;
  labels: AuthBlockLabels;
}) => {
  const hasProviders = !props.ssoProviders || props.ssoProviders.length > 0;
  if (!props.onSsoClick || !hasProviders) return null;
  return (
    <>
      <SsoActionGroup
        providers={props.ssoProviders}
        compact={compact}
        disabled={props.disabled}
        defaultLabel={labels.ssoDefaultButton}
        onSsoClick={props.onSsoClick}
      />
      <Separator label={labels.orEmailSeparator} />
    </>
  );
};

const useAuthFormState = (props: AuthBlockProps, defaultMode: AuthMode) => {
  const [innerMode, setInnerMode] = useState<AuthMode>(defaultMode);
  const [innerEmail, setInnerEmail] = useState(props.defaultEmail ?? "");
  const [innerPassword, setInnerPassword] = useState(props.defaultPassword ?? "");
  const mode = props.mode ?? innerMode;
  const email = props.email ?? innerEmail;
  const password = props.password ?? innerPassword;
  const isLogin = mode === "login";

  const setEmail = (next: string) => {
    if (props.email === undefined) setInnerEmail(next);
    props.onEmailChange?.(next);
  };
  const setPassword = (next: string) => {
    if (props.password === undefined) setInnerPassword(next);
    props.onPasswordChange?.(next);
  };
  const toggleMode = () => {
    const next: AuthMode = isLogin ? "signup" : "login";
    if (props.mode === undefined) setInnerMode(next);
    props.onModeChange?.(next);
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (props.disabled || props.readOnly) return;
    props.onSubmit?.({ mode, email, password });
  };
  return { isLogin, email, setEmail, password, setPassword, toggleMode, handleSubmit };
};

interface AuthCardViewProps {
  props: AuthBlockProps;
  form: ReturnType<typeof useAuthFormState>;
  labels: AuthBlockLabels;
  isCard: boolean;
  variant: AuthBlockVariant;
  compact: boolean;
  rootProps: ComponentProps<"div">;
}

const AuthFormCard = (view: AuthCardViewProps) => {
  const { props, form, labels, isCard, variant, compact, rootProps } = view;
  const cardClass = isCard
    ? authCardVariants({ variant, compact })
    : "w-full border-0 bg-transparent shadow-none";
  const cardSlotProps = isCard
    ? { ...rootProps, "data-slot": "auth-block", "data-variant": variant }
    : undefined;

  return (
    <Card {...cardSlotProps} className={cn(cardClass, isCard && props.className)}>
      <AuthCardHeader
        isLogin={form.isLogin}
        brandName={props.brandName}
        tagline={isCard ? props.tagline : undefined}
        compact={compact}
        labels={labels}
      />
      <CardContent className={cn("flex flex-col gap-4", compact && "gap-3 px-5 py-2.5")}>
        <AuthSsoSection props={props} compact={compact} labels={labels} />
        <CredentialsForm
          isLogin={form.isLogin}
          compact={compact}
          email={form.email}
          password={form.password}
          error={props.error}
          loading={props.loading}
          disabled={props.disabled}
          readOnly={props.readOnly}
          required={props.required ?? true}
          showForgotPassword={props.showForgotPassword}
          labels={labels}
          onEmailChange={form.setEmail}
          onPasswordChange={form.setPassword}
          onForgotPassword={props.onForgotPassword}
          onSubmit={form.handleSubmit}
        />
      </CardContent>
      {(props.allowSignup ?? true) && (
        <AuthFooter
          isLogin={form.isLogin}
          disabled={props.disabled}
          labels={labels}
          onToggle={form.toggleMode}
        />
      )}
    </Card>
  );
};

export const AuthBlock = (props: AuthBlockProps) => {
  const variant = props.variant ?? "default";
  const compact = props.compact ?? false;
  const isCard = (props.layout ?? "card") === "card";
  const labels = useMemo(() => ({ ...DEFAULT_AUTH_BLOCK_LABELS, ...props.labels }), [props.labels]);
  const form = useAuthFormState(props, props.defaultMode ?? "login");
  const rootProps = nativeDivProps(props);
  const cardNode = (
    <AuthFormCard
      props={props}
      form={form}
      labels={labels}
      isCard={isCard}
      variant={variant}
      compact={compact}
      rootProps={rootProps}
    />
  );

  if (isCard) return cardNode;
  return (
    <div
      {...rootProps}
      data-slot="auth-block"
      data-variant={variant}
      className={cn(authSplitFrameVariants({ variant, compact }), props.className)}
    >
      {props.showcaseSlot ?? (
        <BrandShowcase
          brandName={props.brandName}
          showcaseBadge={props.showcaseBadge}
          showcaseTitle={props.showcaseTitle}
          tagline={props.tagline}
          showcaseMetrics={props.showcaseMetrics}
          complianceNote={props.complianceNote}
          compact={compact}
        />
      )}
      <div className="flex items-center justify-center">{cardNode}</div>
    </div>
  );
};
