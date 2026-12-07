"use client";

/**
 * AuthBlock：由 Card、LockInput、Separator 与 Button 组合而成的登录/注册认证区块。
 */
import { cn } from "@matt-ui/utils";
import { Shield } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../card/index.js";
import { Separator } from "../separator/index.js";
import { AuthFooter, BrandShowcase, CredentialsForm, SsoActionGroup } from "./auth-block-parts.js";
import type {
  AuthBlockProps,
  AuthBlockVariant,
  AuthMode,
  AuthSsoProvider,
} from "./auth-block.types.js";
import { authCardVariants, authSplitFrameVariants } from "./auth-block.variants.js";

interface AuthFormCardProps {
  isLogin: boolean;
  allowSignup: boolean;
  isCardLayout: boolean;
  variant: AuthBlockVariant;
  compact: boolean;
  brandName: string;
  tagline?: string;
  ssoProviders?: AuthSsoProvider[];
  showForgotPassword?: boolean;
  error?: string;
  loading?: boolean;
  email: string;
  password: string;
  onEmailChange: (next: string) => void;
  onPasswordChange: (next: string) => void;
  onToggleMode: () => void;
  onSsoClick?: (providerId?: string) => void;
  onForgotPassword?: () => void;
  onSubmit: (event: FormEvent) => void;
  className?: string;
}

const AuthCardHeader = ({
  isLogin,
  brandName,
  tagline,
  compact,
}: {
  isLogin: boolean;
  brandName: string;
  tagline?: string;
  compact: boolean;
}) => {
  const defaultDesc = isLogin ? "使用单点登录或工作邮箱进入你的空间" : "几秒内开启你的专属产品空间";
  return (
    <CardHeader className={cn("items-center text-center", compact && "px-5 pt-5 pb-2")}>
      <div className="mb-2 inline-flex size-11 items-center justify-center rounded-2xl border border-solid border-border/80 bg-secondary/70 text-foreground shadow-xs dark:border-white/10 dark:bg-white/[0.05]">
        <Shield aria-hidden="true" className="size-5" />
      </div>
      <CardTitle className="text-lg tracking-[-0.025em]">
        {isLogin ? `登录 ${brandName}` : `创建 ${brandName} 账号`}
      </CardTitle>
      <CardDescription>{tagline ?? defaultDesc}</CardDescription>
    </CardHeader>
  );
};

const AuthFormCard = (p: AuthFormCardProps) => {
  const showSso = !p.ssoProviders || p.ssoProviders.length > 0;
  const cardClass = p.isCardLayout
    ? authCardVariants({ variant: p.variant, compact: p.compact })
    : "w-full border-0 bg-transparent shadow-none";

  return (
    <Card
      data-slot={p.isCardLayout ? "auth-block" : undefined}
      data-variant={p.isCardLayout ? p.variant : undefined}
      className={cn(cardClass, p.className)}
    >
      <AuthCardHeader
        isLogin={p.isLogin}
        brandName={p.brandName}
        tagline={p.tagline}
        compact={p.compact}
      />
      <CardContent className={cn("flex flex-col gap-4", p.compact && "gap-3 px-5 py-2.5")}>
        {showSso && (
          <>
            <SsoActionGroup
              providers={p.ssoProviders}
              compact={p.compact}
              onSsoClick={p.onSsoClick}
            />
            <Separator label="或使用邮箱" />
          </>
        )}
        <CredentialsForm
          isLogin={p.isLogin}
          compact={p.compact}
          email={p.email}
          password={p.password}
          error={p.error}
          loading={p.loading}
          showForgotPassword={p.showForgotPassword}
          onEmailChange={p.onEmailChange}
          onPasswordChange={p.onPasswordChange}
          onForgotPassword={p.onForgotPassword}
          onSubmit={p.onSubmit}
        />
      </CardContent>
      {p.allowSignup && <AuthFooter isLogin={p.isLogin} onToggle={p.onToggleMode} />}
    </Card>
  );
};

const resolveAuthDefaults = (props: AuthBlockProps) => ({
  defaultMode: props.defaultMode ?? "login",
  allowSignup: props.allowSignup ?? true,
  layout: props.layout ?? "card",
  variant: props.variant ?? "default",
  compact: props.compact ?? false,
  brandName: props.brandName ?? "matt-ui",
});

const useAuthFormState = (props: AuthBlockProps, defaultMode: AuthMode) => {
  const [innerMode, setInnerMode] = useState<AuthMode>(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const mode = props.mode ?? innerMode;
  const isLogin = mode === "login";
  const toggleMode = () => {
    const next: AuthMode = isLogin ? "signup" : "login";
    if (props.mode === undefined) setInnerMode(next);
    props.onModeChange?.(next);
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit?.({ mode, email, password });
  };
  return { isLogin, email, setEmail, password, setPassword, toggleMode, handleSubmit };
};

export const AuthBlock = (props: AuthBlockProps) => {
  const cfg = resolveAuthDefaults(props);
  const form = useAuthFormState(props, cfg.defaultMode);
  const isCard = cfg.layout === "card";

  const formCard = (
    <AuthFormCard
      isLogin={form.isLogin}
      allowSignup={cfg.allowSignup}
      isCardLayout={isCard}
      variant={cfg.variant}
      compact={cfg.compact}
      brandName={cfg.brandName}
      tagline={isCard ? props.tagline : undefined}
      ssoProviders={props.ssoProviders}
      showForgotPassword={props.showForgotPassword}
      error={props.error}
      loading={props.loading}
      email={form.email}
      password={form.password}
      onEmailChange={form.setEmail}
      onPasswordChange={form.setPassword}
      onToggleMode={form.toggleMode}
      onSsoClick={props.onSsoClick}
      onForgotPassword={props.onForgotPassword}
      onSubmit={form.handleSubmit}
      className={isCard ? props.className : undefined}
    />
  );

  if (isCard) return formCard;
  return (
    <div
      data-slot="auth-block"
      data-variant={cfg.variant}
      className={cn(
        authSplitFrameVariants({ variant: cfg.variant, compact: cfg.compact }),
        props.className,
      )}
    >
      {props.showcaseSlot ?? (
        <BrandShowcase
          brandName={cfg.brandName}
          tagline={props.tagline}
          complianceNote={props.complianceNote}
          compact={cfg.compact}
        />
      )}
      <div className="flex items-center justify-center">{formCard}</div>
    </div>
  );
};
