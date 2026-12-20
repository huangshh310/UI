import type { ComponentDoc } from "./registry.types";

export const AUTH_BLOCK_DOC: ComponentDoc = {
  slug: "auth-block",
  name: "Auth Block",
  description:
    "由 Card、LockInput、Separator 与 Button 组合而成的登录/注册认证区块，支持单卡居中、双栏品牌分屏、多 SSO 入口、受控凭据与校验态反馈。",
  category: "blocks",
  registryName: "auth-block",
  usage: `import { AuthBlock } from "@/components/ui/auth-block";

export function SignInForm() {
  return (
    <AuthBlock
      brandName="Studio Cloud"
      showForgotPassword
      onSsoClick={(providerId) => startSso(providerId)}
      onForgotPassword={() => navigate("/reset-password")}
      onSubmit={(payload) => authenticate(payload)}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "登录与注册认证卡",
      description:
        "邮箱与密码统一采用 LockInput 聚焦锁定环与显隐切换，100% 由本库基础原语拼装，自动携带全部组件依赖。",
      file: "auth-block/basic.tsx",
    },
    {
      slug: "split",
      name: "双栏品牌分屏注册页",
      description:
        '通过 layout="split"、variant="elevated" 与 showcaseMetrics 渲染左侧品牌展示 + 右侧表单的宽屏注册认证区块。',
      file: "auth-block/split.tsx",
      directory: false,
    },
    {
      slug: "providers",
      name: "多 SSO 通道与紧凑校验态",
      description:
        '组合 ssoProviders、compact、variant="subtle" 与 error 提示横幅，适配弹窗与安全门禁登录场景。',
      file: "auth-block/providers.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "mode",
      type: '"login" | "signup"',
      defaultValue: "—",
      description: "受控认证模式",
    },
    {
      name: "defaultMode",
      type: '"login" | "signup"',
      defaultValue: '"login"',
      description: "非受控初始模式",
    },
    {
      name: "allowSignup",
      type: "boolean",
      defaultValue: "true",
      description: "是否允许切换到注册模式",
    },
    {
      name: "email",
      type: "string",
      defaultValue: "—",
      description: "受控邮箱输入值",
    },
    {
      name: "defaultEmail",
      type: "string",
      defaultValue: '""',
      description: "非受控初始邮箱值",
    },
    {
      name: "password",
      type: "string",
      defaultValue: "—",
      description: "受控密码输入值",
    },
    {
      name: "defaultPassword",
      type: "string",
      defaultValue: '""',
      description: "非受控初始密码值",
    },
    {
      name: "layout",
      type: '"card" | "split"',
      defaultValue: '"card"',
      description: "单卡居中或双栏品牌分屏布局",
    },
    {
      name: "variant",
      type: '"default" | "elevated" | "subtle"',
      defaultValue: '"default"',
      description: "容器表面与阴影层级变体",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "紧凑内边距与输入高度，适合弹窗或窄栏",
    },
    { name: "brandName", type: "string", defaultValue: "—", description: "标题品牌名" },
    {
      name: "tagline",
      type: "ReactNode",
      defaultValue: "随模式自动切换",
      description: "自定义副标题或品牌标语",
    },
    {
      name: "ssoProviders",
      type: "AuthSsoProvider[]",
      defaultValue: "—",
      description: "自定义第三方或 Passkey 登录入口列表；未提供 onSsoClick 时不渲染",
    },
    {
      name: "showcaseSlot",
      type: "ReactNode",
      defaultValue: "—",
      description: "split 布局左侧自定义品牌展示槽",
    },
    {
      name: "showcaseBadge",
      type: "ReactNode",
      defaultValue: "—",
      description: "split 布局左侧顶部徽标内容",
    },
    {
      name: "showcaseTitle",
      type: "ReactNode",
      defaultValue: "—",
      description: "split 布局左侧主标题",
    },
    {
      name: "showcaseMetrics",
      type: "AuthShowcaseMetric[]",
      defaultValue: "—",
      description: "split 布局左侧指标卡片列表",
    },
    {
      name: "complianceNote",
      type: "ReactNode",
      defaultValue: "—",
      description: "split 布局左下角合规或安全说明",
    },
    {
      name: "showForgotPassword",
      type: "boolean",
      defaultValue: "true",
      description: "登录态下是否在密码栏右侧展示「忘记密码？」入口（需同时提供 onForgotPassword）",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: '表单级错误提示，自动渲染 role="alert" 横幅并标记输入项 aria-invalid',
    },
    {
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "提交按钮加载状态",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用整个认证表单与所有动作按钮",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "输入项只读状态并阻止提交",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "true",
      description: "凭据输入框是否必填",
    },
    {
      name: "labels",
      type: "Partial<AuthBlockLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、标签、占位符、按钮与底部切换提示文案",
    },
    {
      name: "onModeChange",
      type: "(mode: AuthMode) => void",
      defaultValue: "—",
      description: "切换登录/注册模式时触发",
    },
    {
      name: "onEmailChange",
      type: "(email: string) => void",
      defaultValue: "—",
      description: "邮箱输入值变化时触发",
    },
    {
      name: "onPasswordChange",
      type: "(password: string) => void",
      defaultValue: "—",
      description: "密码输入值变化时触发",
    },
    {
      name: "onSsoClick",
      type: "(providerId?: string) => void",
      defaultValue: "—",
      description: "点击 SSO 入口回调；未提供时不渲染 SSO 区块",
    },
    {
      name: "onForgotPassword",
      type: "() => void",
      defaultValue: "—",
      description: "点击「忘记密码？」回调；未提供时不渲染该入口",
    },
    {
      name: "onSubmit",
      type: "(payload: AuthPayload) => void",
      defaultValue: "—",
      description: "提交表单回调",
    },
  ],
  accessibility: [
    "所有输入项均复用 LockInput 的 useId 显式标签关联与单层焦点环，密码输入内置明暗文切换与键盘语义。",
    '错误提示横幅声明 role="alert"，并经 aria-describedby 与 aria-invalid 关联输入项，双主题下均满足 WCAG AA 对比度门禁。',
  ],
};
