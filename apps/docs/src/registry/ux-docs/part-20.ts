/** 交互组件文档分片 20。 */
import { NetworkHopTestBasic } from "@/demos/network-hop-test/basic";
import { NotificationPrimingBasic } from "@/demos/notification-priming/basic";
import { OfflineReconnectBasic } from "@/demos/offline-reconnect/basic";
import { PageSpeedAuditBasic } from "@/demos/page-speed-audit/basic";
import { PasskeyMagicLinkBasic } from "@/demos/passkey-magic-link/basic";
import { PasskeySigninBasic } from "@/demos/passkey-signin/basic";
import { PasswordResetFlowBasic } from "@/demos/password-reset-flow/basic";
import { PermissionMatrixBasic } from "@/demos/permission-matrix/basic";
import { PinKeypadBasic } from "@/demos/pin-keypad/basic";
import { QueueDispenserBasic } from "@/demos/queue-dispenser/basic";
import { RankedBallotBasic } from "@/demos/ranked-ballot/basic";
import { ReleasePromotionBasic } from "@/demos/release-promotion/basic";
import { ResourceAllocationBasic } from "@/demos/resource-allocation/basic";
import { ScheduledOutboxBasic } from "@/demos/scheduled-outbox/basic";
import { SignUpFormBasic } from "@/demos/sign-up-form/basic";
import { SignupMultistepBasic } from "@/demos/signup-multistep/basic";
import { SocialLoginButtonsBasic } from "@/demos/social-login-buttons/basic";
import { SocialSignInStackBasic } from "@/demos/social-sign-in-stack/basic";
import { StoreLocatorBasic } from "@/demos/store-locator/basic";
import { SupportChatWidgetBasic } from "@/demos/support-chat-widget/basic";
import { TeamInviteBasic } from "@/demos/team-invite/basic";
import { TermsAgreementBasic } from "@/demos/terms-agreement/basic";
import { TermsScrollConsentBasic } from "@/demos/terms-scroll-consent/basic";
import { TwoFactorCodeBasic } from "@/demos/two-factor-code/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_20: ComponentDoc[] = [
  createUxDoc({
    slug: "network-hop-test",
    pascal: "NetworkHopTest",
    title: "Network path diagnosis",
    summary:
      "逐跳排查设备至源站的网络诊断面板，探测停在故障节点后可通过重路由切换备用路径恢复连通。",
    hint: "先点击诊断定位故障，再点击重路由恢复",
    category: "blocks",
    Demo: NetworkHopTestBasic,
  }),
  createUxDoc({
    slug: "notification-priming",
    pascal: "NotificationPriming",
    title: "Ask-first notification permission",
    summary: "在请求浏览器通知权限前先以友好卡片征询意愿，点击开启后弹出顶部气泡指引用户点击允许。",
    hint: "点击开启通知，再点击上方提示中的允许",
    category: "blocks",
    Demo: NotificationPrimingBasic,
  }),
  createUxDoc({
    slug: "offline-reconnect",
    pascal: "OfflineReconnect",
    title: "Offline message queue",
    summary: "断网时滑出搜索横幅并将消息暂存为虚线队列气泡，重新联网后横幅转绿并按序自动补发消息。",
    hint: "断网后发送几条消息，再开启右上角网络",
    category: "blocks",
    Demo: OfflineReconnectBasic,
  }),
  createUxDoc({
    slug: "page-speed-audit",
    pascal: "PageSpeedAudit",
    title: "Filmstrip page speed audit",
    summary:
      "页面测速审计面板按时间线记录渲染胶片帧并标记最大元素时刻，同步绘制四项评分圆环与指标条。",
    hint: "点击重新运行观看渲染胶片与评分圆环",
    category: "blocks",
    Demo: PageSpeedAuditBasic,
  }),
  createUxDoc({
    slug: "passkey-magic-link",
    pascal: "PasskeyMagicLink",
    title: "Passkey sign-in button",
    summary:
      "Passkey 登录按钮点击后变形为正方形识别区并逐条绘制指纹纹路，扫描光束掠过后转为验证对勾。",
    hint: "点击 Passkey 登录按钮体验指纹扫描",
    category: "blocks",
    Demo: PasskeyMagicLinkBasic,
  }),
  createUxDoc({
    slug: "passkey-signin",
    pascal: "PasskeySignin",
    title: "One-touch passkey sign-in",
    summary:
      "一键 Passkey 登录卡片点击后弹出底部设备校验抽屉，指纹逐圈点亮完成验证并跳转至欢迎页。",
    hint: "点击 Passkey 登录并等待指纹验证完成",
    category: "blocks",
    Demo: PasskeySigninBasic,
  }),
  createUxDoc({
    slug: "password-reset-flow",
    pascal: "PasswordResetFlow",
    title: "Password reset",
    summary:
      "密码重置流程在提交邮箱后发射纸飞机并转入查收邮件界面，倒计时圆环走完后才解锁重发按钮。",
    hint: "输入邮箱后点击发送重置链接体验流程",
    category: "blocks",
    Demo: PasswordResetFlowBasic,
  }),
  createUxDoc({
    slug: "permission-matrix",
    pascal: "PermissionMatrix",
    title: "Role permission matrix",
    summary:
      "角色权限矩阵表用于按角色开关查看、编辑与分享权限，点击单元格即可切换且所有者核心权限锁定。",
    hint: "点击编辑者或访客行单元格切换对应权限",
    category: "blocks",
    Demo: PermissionMatrixBasic,
  }),
  createUxDoc({
    slug: "pin-keypad",
    pascal: "PinKeypad",
    title: "PIN keypad",
    summary: "仿银行应用六位随机数字键盘，输错时圆点变红晃动清空并重排按键，输对则聚合为绿色对勾。",
    hint: "输入六位演示密码 123456 体验校验",
    category: "forms",
    Demo: PinKeypadBasic,
  }),
  createUxDoc({
    slug: "queue-dispenser",
    pascal: "QueueDispenser",
    title: "Queue caller",
    summary:
      "柜台叫号队列控制台，取号后自动加长前方等待队列，点击叫号则翻转放大当前号码并同步缩短队列。",
    hint: "交替点击取号与叫号按钮观察队列变化",
    category: "blocks",
    Demo: QueueDispenserBasic,
  }),
  createUxDoc({
    slug: "ranked-ballot",
    pascal: "RankedBallot",
    title: "Ranked ballot",
    summary:
      "排序选择投票面板支持在投票前通过箭头调整各选项的优先顺位，提交后按顺位权重自动计分排名。",
    hint: "用向上箭头调整选项顺位后点击投票",
    category: "blocks",
    Demo: RankedBallotBasic,
  }),
  createUxDoc({
    slug: "release-promotion",
    pascal: "ReleasePromotion",
    title: "Release promotion gate",
    summary:
      "版本发布晋级门禁流程将包体依次推进至开发、预发与生产环境，每次点击先执行检查再流转并支持重演。",
    hint: "逐步点击晋级按钮依次完成各环境发布",
    category: "blocks",
    Demo: ReleasePromotionBasic,
  }),
  createUxDoc({
    slug: "resource-allocation",
    pascal: "ResourceAllocation",
    title: "Capacity budget split",
    summary:
      "团队算力配额分配器让三组共享总核心上限，修改任一数值时上方分配条实时重分并动态限制可调上限。",
    hint: "调整团队名称下方的核心数分配算力配额",
    category: "blocks",
    Demo: ResourceAllocationBasic,
  }),
  createUxDoc({
    slug: "scheduled-outbox",
    pascal: "ScheduledOutbox",
    title: "Scheduled outbox",
    summary:
      "定时邮件发件箱卡片管理待发邮件，点击预约时段即可修改发送时间，或点击发送箭头跳过等待立即发出。",
    hint: "点击预约时间修改计划，或点箭头立即发送",
    category: "blocks",
    Demo: ScheduledOutboxBasic,
  }),
  createUxDoc({
    slug: "sign-up-form",
    pascal: "SignUpForm",
    title: "Sign-up password",
    summary: "聚焦密码校验的注册表单，随输入推进四段强度条并在满足全部规则后激活提交按钮。",
    hint: "逐字输入密码查看强度校验",
    category: "blocks",
    Demo: SignUpFormBasic,
  }),
  createUxDoc({
    slug: "signup-multistep",
    pascal: "SignupMultistep",
    title: "One-question-at-a-time sign-up",
    summary: "每次仅展示一题的分步注册流程，回答后收起为顶部摘要胶囊且支持点击回跳修改。",
    hint: "按步输入信息或点摘要修改",
    category: "blocks",
    Demo: SignupMultistepBasic,
  }),
  createUxDoc({
    slug: "social-login-buttons",
    pascal: "SocialLoginButtons",
    title: "Social sign-in buttons",
    summary: "选择第三方登录方式后其余按钮收起折叠，连接完成展示已绑定账号并支持切换重试。",
    hint: "点击任意登录按钮体验连接",
    category: "buttons",
    Demo: SocialLoginButtonsBasic,
  }),
  createUxDoc({
    slug: "social-sign-in-stack",
    pascal: "SocialSignInStack",
    title: "Social sign-in buttons",
    summary: "等宽堆叠的第三方快捷登录按钮组，点击任一项后其余折叠退后并展示已连接状态。",
    hint: "点击任意快捷登录按钮",
    category: "buttons",
    Demo: SocialSignInStackBasic,
  }),
  createUxDoc({
    slug: "store-locator",
    pascal: "StoreLocator",
    title: "Store locator map synced with a list",
    summary: "上方地图标记与下方门店列表双向联动的寻店视图，悬停弹跳标点，点击平滑居中定位。",
    hint: "点击列表门店或地图标记点",
    category: "blocks",
    Demo: StoreLocatorBasic,
  }),
  createUxDoc({
    slug: "support-chat-widget",
    pascal: "SupportChatWidget",
    title: "Support chat from a launcher bubble",
    summary: "从右下角气泡原地展开的客服聊天窗，支持快捷提问自动回复帮助卡片及转接人工坐席。",
    hint: "点击右下角气泡并选快捷问题",
    category: "blocks",
    Demo: SupportChatWidgetBasic,
  }),
  createUxDoc({
    slug: "team-invite",
    pascal: "TeamInvite",
    title: "Team invites through to acceptance",
    summary: "工作区成员邀请管理流，发送邀请后顶部插入待接受行并在对方同意后点亮头像与身份切换。",
    hint: "输入邮箱发出邀请并观察接受",
    category: "blocks",
    Demo: TeamInviteBasic,
  }),
  createUxDoc({
    slug: "terms-agreement",
    pascal: "TermsAgreement",
    title: "Terms agreement",
    summary: "支持全选联动与半选状态的条款同意表，勾选全部必选项后确认按钮自左向右填充激活。",
    hint: "点击全部同意或逐项勾选测试",
    category: "blocks",
    Demo: TermsAgreementBasic,
  }),
  createUxDoc({
    slug: "terms-scroll-consent",
    pascal: "TermsScrollConsent",
    title: "Read-to-agree terms",
    summary: "阅读进度随条款滚动填充边框，滑到底部后解锁必选勾选框并依次勾亮同意按钮。",
    hint: "将条款滚到底部后再勾选同意",
    category: "blocks",
    Demo: TermsScrollConsentBasic,
  }),
  createUxDoc({
    slug: "two-factor-code",
    pascal: "TwoFactorCode",
    title: "Number-match device approval",
    summary: "新设备登录时的数字匹配确认框，伴随心跳定位点与倒计时圆环，选对匹配数字即可核准放行。",
    hint: "点选目标数字核准或点击拒绝",
    category: "blocks",
    Demo: TwoFactorCodeBasic,
  }),
];
