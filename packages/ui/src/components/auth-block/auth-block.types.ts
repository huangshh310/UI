import type { ComponentProps, ReactNode } from "react";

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
