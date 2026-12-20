"use client";

/**
 * AuthBlock：由 Card、LockInput、Separator 与 Button 组合而成的登录/注册认证区块。
 */
import { cn } from "@matt-ui/utils";
import { Shield } from "lucide-react";
import { useMemo, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../card/index.js";
import { Separator } from "../separator/index.js";
import { CredentialsForm, DEFAULT_AUTH_BLOCK_LABELS, SsoActionGroup } from "./auth-block-parts.js";
import { AuthFooter, BrandShowcase } from "./auth-block.showcase.js";
import type {
  AuthBlockLabels,
  AuthBlockProps,
  AuthBlockVariant,
  AuthMode,
} from "./auth-block.types.js";
import { authCardVariants, authSplitFrameVariants } from "./auth-block.variants.js";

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
