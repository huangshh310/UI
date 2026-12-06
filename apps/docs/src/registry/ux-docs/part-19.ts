/** 交互组件文档分片 19。 */
import { CheckinTicketBasic } from "@/demos/checkin-ticket/basic";
import { ChecksumVerifierBasic } from "@/demos/checksum-verifier/basic";
import { ClipboardShelfBasic } from "@/demos/clipboard-shelf/basic";
import { ControlHandoffBasic } from "@/demos/control-handoff/basic";
import { DevicePairingBasic } from "@/demos/device-pairing/basic";
import { DomainConnectBasic } from "@/demos/domain-connect/basic";
import { DomainSearchBasic } from "@/demos/domain-search/basic";
import { DragToTrashBasic } from "@/demos/drag-to-trash/basic";
import { EmailSignInFormBasic } from "@/demos/email-sign-in-form/basic";
import { EmailVerificationCodeBasic } from "@/demos/email-verification-code/basic";
import { EventReplayBasic } from "@/demos/event-replay/basic";
import { FeatureVoteBoardBasic } from "@/demos/feature-vote-board/basic";
import { FeedbackPinsBasic } from "@/demos/feedback-pins/basic";
import { FocusModeBasic } from "@/demos/focus-mode/basic";
import { ForgotPasswordCountdownBasic } from "@/demos/forgot-password-countdown/basic";
import { GoogleSignInButtonBasic } from "@/demos/google-sign-in-button/basic";
import { InvitePeopleBasic } from "@/demos/invite-people/basic";
import { KeyRotationBasic } from "@/demos/key-rotation/basic";
import { LinkShortenerBasic } from "@/demos/link-shortener/basic";
import { LiquidWaveOnboardingBasic } from "@/demos/liquid-wave-onboarding/basic";
import { LiveOrdersTableBasic } from "@/demos/live-orders-table/basic";
import { LoginCardFeedbackBasic } from "@/demos/login-card-feedback/basic";
import { LongPressPeekBasic } from "@/demos/long-press-peek/basic";
import { MagicLinkSentBasic } from "@/demos/magic-link-sent/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_19: ComponentDoc[] = [
  createUxDoc({
    slug: "checkin-ticket",
    pascal: "CheckinTicket",
    title: "Ticket check-in",
    summary: "模拟现场扫码入场的电子票核验界面，点击票面完成核验标记并支持再次点击签发新票。",
    hint: "点击门票触发核验入场，再次点击生成一张新票",
    category: "blocks",
    Demo: CheckinTicketBasic,
  }),
  createUxDoc({
    slug: "checksum-verifier",
    pascal: "ChecksumVerifier",
    title: "Checksum verifier",
    summary: "实时计算文档哈希摘要并与原始校验和比对的验证器，改动任意字符即刻标出不匹配警报。",
    hint: "修改正文中的任意字符，观察下方校验和变化",
    category: "blocks",
    Demo: ChecksumVerifierBasic,
  }),
  createUxDoc({
    slug: "clipboard-shelf",
    pascal: "ClipboardShelf",
    title: "Clipboard shelf",
    summary: "将常用片段收拢在上方架子上的剪贴板工具，按点击顺序拼接成完整句子并支持一键清空。",
    hint: "依次点击上方架子中的片段，将它们拼成完整句子",
    category: "blocks",
    Demo: ClipboardShelfBasic,
  }),
  createUxDoc({
    slug: "control-handoff",
    pascal: "ControlHandoff",
    title: "Shared control handoff",
    summary: "用于多人协作场景的编辑控制权移交面板，点击协作者光标即可瞬间交接权限并同步编辑动作。",
    hint: "点击协作者的光标按钮，将当前编辑控制权移交",
    category: "blocks",
    Demo: ControlHandoffBasic,
  }),
  createUxDoc({
    slug: "device-pairing",
    pascal: "DevicePairing",
    title: "Device pairing radar",
    summary:
      "持续旋转扫描并伴随中心波纹扩散的设备配对雷达，光束扫过即闪现周边设备且点击可连线配对。",
    hint: "点击扫描附近设备，再点击出现的设备建立连接",
    category: "blocks",
    Demo: DevicePairingBasic,
  }),
  createUxDoc({
    slug: "domain-connect",
    pascal: "DomainConnect",
    title: "Step-by-step domain connection",
    summary:
      "引导配置域名解析与证书签发的连接面板，逐条复制记录并验证时地图节点将随全球传播逐一点亮。",
    hint: "复制任意解析记录值，然后点击验证按钮查看流程",
    category: "blocks",
    Demo: DomainConnectBasic,
  }),
  createUxDoc({
    slug: "domain-search",
    pascal: "DomainSearch",
    title: "Domain search with live availability",
    summary: "输入域名后依次检测常见后缀的可用性与价格，支持直接加购或标识已被占用。",
    hint: "输入名称搜索域名，点击添加可用后缀",
    category: "blocks",
    Demo: DomainSearchBasic,
  }),
  createUxDoc({
    slug: "drag-to-trash",
    pascal: "DragToTrash",
    title: "Drag-to-trash bin",
    summary: "将文件拖近废纸篓时盖子会微张，松手后吸入计数并支持一键撤销还原到原位。",
    hint: "拖放文件至右下角废纸篓，或聚焦后按删除键",
    category: "blocks",
    Demo: DragToTrashBasic,
  }),
  createUxDoc({
    slug: "email-sign-in-form",
    pascal: "EmailSignInForm",
    title: "Email sign-in form",
    summary: "带浮动标签与密码显隐眨眼的邮箱登录表单，输错时震动提示，通过则收缩为完成对勾。",
    hint: "输入错误密码观察震动，再输入正确密码登录",
    category: "blocks",
    Demo: EmailSignInFormBasic,
  }),
  createUxDoc({
    slug: "email-verification-code",
    pascal: "EmailVerificationCode",
    title: "Verification code",
    summary: "六位方框验证码输入组件，支持自动跳转与整段粘贴，错误时震动清空，正确则聚合打勾。",
    hint: "输入错误数字或 482915 体验校验状态",
    category: "forms",
    Demo: EmailVerificationCodeBasic,
  }),
  createUxDoc({
    slug: "event-replay",
    pascal: "EventReplay",
    title: "Event replay tape",
    summary: "还原用户在表单上的光标轨迹、点击涟漪与逐字输入过程，底部时间轴支持拖拽定位。",
    hint: "点击播放或拖动下方时间轴跳转到任意时刻",
    category: "blocks",
    Demo: EventReplayBasic,
  }),
  createUxDoc({
    slug: "feature-vote-board",
    pascal: "FeatureVoteBoard",
    title: "Feature request board that reorders on votes",
    summary: "产品需求投票看板，投票后票数滚动增加并依据排名自动上移重排，同时附带进度徽章。",
    hint: "点击条目左侧箭头投票，再次点击可取消投票",
    category: "blocks",
    Demo: FeatureVoteBoardBasic,
  }),
  createUxDoc({
    slug: "feedback-pins",
    pascal: "FeedbackPins",
    title: "Feedback pins on the page",
    summary: "在页面预览中开启批注模式后可任意落点插针发表评论，解决后图钉转为绿色完成标记。",
    hint: "开启批注模式后点击预览区任意位置添加图钉",
    category: "blocks",
    Demo: FeedbackPinsBasic,
  }),
  createUxDoc({
    slug: "focus-mode",
    pascal: "FocusMode",
    title: "Focus mode",
    summary: "开启专注模式后四周通知标签依次模糊退场，月牙图标呼吸发光并启动二十五分钟倒计时。",
    hint: "点击开关切换专注模式，观察通知退场与计时",
    category: "blocks",
    Demo: FocusModeBasic,
  }),
  createUxDoc({
    slug: "forgot-password-countdown",
    pascal: "ForgotPasswordCountdown",
    title: "Lockout countdown",
    summary: "账号因多次输错锁定后呈现倒计时缩减圆环，时间归零时锁扣弹开并支持先行发送重置邮件。",
    hint: "等待 15 秒解锁，或点击发送重置链接按钮",
    category: "blocks",
    Demo: ForgotPasswordCountdownBasic,
  }),
  createUxDoc({
    slug: "google-sign-in-button",
    pascal: "GoogleSignInButton",
    title: "Google sign-in button",
    summary:
      "随场景明暗切换外观的第三方账号登录按钮，点击后图标化为四色旋转圆环并依次完成连接提示。",
    hint: "点击登录按钮观察旋转加载与已登录状态切换",
    category: "buttons",
    Demo: GoogleSignInButtonBasic,
  }),
  createUxDoc({
    slug: "invite-people",
    pascal: "InvitePeople",
    title: "Invite people",
    summary:
      "团队成员邀请卡片，输入邮箱生成首字母头像标签，发送后头像依次飞入顶部成员堆叠并打勾确认。",
    hint: "输入邮箱按回车生成标签，再点击发送邀请",
    category: "blocks",
    Demo: InvitePeopleBasic,
  }),
  createUxDoc({
    slug: "key-rotation",
    pascal: "KeyRotation",
    title: "Key rotation vault",
    summary:
      "分步演示 API 密钥轮换的安全保险库，新密钥启用同时旧密钥进入宽限期并在下一步彻底吊销。",
    hint: "按步骤点击轮换按钮体验密钥切换与吊销流程",
    category: "blocks",
    Demo: KeyRotationBasic,
  }),
  createUxDoc({
    slug: "link-shortener",
    pascal: "LinkShortener",
    title: "Link shortener that folds long URLs",
    summary: "长链接折叠压缩工具，生成短链后自动插入下方近期记录列表，每行附带七日点击量迷你柱图。",
    hint: "点击生成短链体验折叠动效，再复制短链接",
    category: "blocks",
    Demo: LinkShortenerBasic,
  }),
  createUxDoc({
    slug: "liquid-wave-onboarding",
    pascal: "LiquidWaveOnboarding",
    title: "Liquid-wave onboarding",
    summary:
      "液态波浪转场引导页，切换页面时新主题色化作翻涌波浪从底部漫过全屏，随后浮现图文与拉伸圆点。",
    hint: "点击下一步切换引导页面，至末页点击开始",
    category: "blocks",
    Demo: LiquidWaveOnboardingBasic,
  }),
  createUxDoc({
    slug: "live-orders-table",
    pascal: "LiveOrdersTable",
    title: "Live table with incoming orders",
    summary:
      "实时订单流入数据表，新订单在顶部滑入高亮并支持点击表头动态重排，暂停后积压条数可批量释放。",
    hint: "点击金额表头排序，或点击顶部按钮暂停实时流",
    category: "charts",
    Demo: LiveOrdersTableBasic,
  }),
  createUxDoc({
    slug: "login-card-feedback",
    pascal: "LoginCardFeedback",
    title: "Sign-in card feedback",
    summary: "带重试次数反馈的登录卡片，输错密码时卡片摇头并提示剩余次数，验证通过则进入欢迎界面。",
    hint: "输入错误密码看摇头提示，输入正确密码登录",
    category: "blocks",
    Demo: LoginCardFeedbackBasic,
  }),
  createUxDoc({
    slug: "long-press-peek",
    pascal: "LongPressPeek",
    title: "Long-press message peek",
    summary:
      "长按会话行下沉并虚化背景，原位弹出消息预览卡片与快捷菜单，滑选松手即可执行置顶等操作。",
    hint: "长按任意对话行呼出预览，滑动至动作后松手",
    category: "blocks",
    Demo: LongPressPeekBasic,
  }),
  createUxDoc({
    slug: "magic-link-sent",
    pascal: "MagicLinkSent",
    title: "Envelope magic-link sign-in",
    summary:
      "信封魔法链接登录流程，点击发送后信纸折入信封飞离屏幕，随后转入带重发倒计时环的查收页。",
    hint: "点击发送登录链接，并在查收页测试重发与返回",
    category: "blocks",
    Demo: MagicLinkSentBasic,
  }),
];
