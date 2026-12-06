/** 交互组件文档分片 16。 */
import { TopographicContoursBasic } from "@/demos/topographic-contours/basic";
import { TypewriterRotatingWordsBasic } from "@/demos/typewriter-rotating-words/basic";
import { VelocitySkewListBasic } from "@/demos/velocity-skew-list/basic";
import { VideoTextTitleBasic } from "@/demos/video-text-title/basic";
import { WaveLettersBasic } from "@/demos/wave-letters/basic";
import { WordCubeBasic } from "@/demos/word-cube/basic";
import { WordFillParagraphBasic } from "@/demos/word-fill-paragraph/basic";
import { XrayCodeLensBasic } from "@/demos/xray-code-lens/basic";
import { AgentTaskStepsBasic } from "@/demos/agent-task-steps/basic";
import { AgentTaskStepsCompactFitDemo } from "@/demos/agent-task-steps/compact-fit";
import { AgentTaskStepsEmbeddedDemo } from "@/demos/agent-task-steps/embedded";
import { AiImageGenerateBasic } from "@/demos/ai-image-generate/basic";
import { AiPromptBoxBasic } from "@/demos/ai-prompt-box/basic";
import { AiPromptHeroBasic } from "@/demos/ai-prompt-hero/basic";
import { AiTldrBasic } from "@/demos/ai-tldr/basic";
import { AiVoiceOrbBasic } from "@/demos/ai-voice-orb/basic";
import { AiVoiceOrbCompactFitDemo } from "@/demos/ai-voice-orb/compact-fit";
import { AiVoiceOrbDarkStageDemo } from "@/demos/ai-voice-orb/dark-stage";
import { CitedAiAnswerBasic } from "@/demos/cited-ai-answer/basic";
import { GhostSuggestionBasic } from "@/demos/ghost-suggestion/basic";
import { ShimmerGradientTextBasic } from "@/demos/shimmer-gradient-text/basic";
import { ThinkingShimmerBasic } from "@/demos/thinking-shimmer/basic";
import { ToolCallApprovalBasic } from "@/demos/tool-call-approval/basic";
import { TypingIndicatorBasic } from "@/demos/typing-indicator/basic";
import { ArticlePaywallBasic } from "@/demos/article-paywall/basic";
import { AutoFeatureTabsBasic } from "@/demos/auto-feature-tabs/basic";
import { AvatarStackJoinBasic } from "@/demos/avatar-stack-join/basic";
import { BentoFeaturesBasic } from "@/demos/bento-features/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_16: ComponentDoc[] = [
  createUxDoc({
    slug: "topographic-contours",
    pascal: "TopographicContours",
    title: "Rising contour map",
    summary: "随指针悬停隆起地形山丘的动态等高线地图，点击可抬升带海拔标注的山峰且高线呈暖色加粗。",
    hint: "悬停地图隆起山丘并点击筑峰",
    category: "motion",
    Demo: TopographicContoursBasic,
  }),
  createUxDoc({
    slug: "typewriter-rotating-words",
    pascal: "TypewriterRotatingWords",
    title: "Typewriter rotating keyword",
    summary: "仅对句末关键词执行逐字退格与重打的打字机特效，随词语切换下划线颜色且光标动静分明。",
    hint: "点下方标签立即改写或悬停暂停",
    category: "motion",
    Demo: TypewriterRotatingWordsBasic,
  }),
  createUxDoc({
    slug: "velocity-skew-list",
    pascal: "VelocitySkewList",
    title: "List that leans with velocity",
    summary:
      "随滚动速度动态产生方向性倾斜与轻微拉伸的列表卡片，停止瞬间弹性回正且顶部显示实时滚速。",
    hint: "快速与慢速交替滚动列表体验",
    category: "motion",
    Demo: VelocitySkewListBasic,
  }),
  createUxDoc({
    slug: "video-text-title",
    pascal: "VideoTextTitle",
    title: "Video-through-text headline",
    summary:
      "将动态实景视频镂空嵌入超大标题文字内部的视觉标题，支持切换场景芯片、暂停播放与指针微视差。",
    hint: "切换场景芯片并悬停标题文字",
    category: "motion",
    Demo: VideoTextTitleBasic,
  }),
  createUxDoc({
    slug: "wave-letters",
    pascal: "WaveLetters",
    title: "Rippling letter logo",
    summary:
      "随指针靠近而独立弹性起伏并变色缩放阴影的字母标志，点击按钮可从左至右发送一次整波涟漪。",
    hint: "划过字母或点击按钮发送波浪",
    category: "motion",
    Demo: WaveLettersBasic,
  }),
  createUxDoc({
    slug: "word-cube",
    pascal: "WordCube",
    title: "Rolling word cube",
    summary:
      "将核心词汇置于 3D 立方体正面的滚动展示块，每次切换向下翻转露出下一面且伴随明暗光影变化。",
    hint: "点上下箭头翻转或点圆点跳转",
    category: "motion",
    Demo: WordCubeBasic,
  }),
  createUxDoc({
    slug: "word-fill-paragraph",
    pascal: "WordFillParagraph",
    title: "Scroll-filled sentence",
    summary:
      "初始呈浅灰色的长句随向下滚动从头至尾逐词填充实色，关键词高亮绽放并在读毕后浮现下一步按钮。",
    hint: "在卡片内缓慢向下滚动阅读",
    category: "motion",
    Demo: WordFillParagraphBasic,
  }),
  createUxDoc({
    slug: "xray-code-lens",
    pascal: "XrayCodeLens",
    title: "Code-revealing x-ray lens",
    summary:
      "悬停定价卡片时跟随指针的圆形 X 光透视镜，镜内实时透出对应元素的源码且点击可全卡切换透视。",
    hint: "移动指针透视并点击查看全卡",
    category: "motion",
    Demo: XrayCodeLensBasic,
  }),
  createUxDoc({
    slug: "agent-task-steps",
    pascal: "AgentTaskSteps",
    title: "Agent task steps",
    summary: "以纵向步骤条实时展示 AI 代理执行流程，连线向下推进并逐项完成与汇总耗时。",
    hint: "观察任务自动推进完成，再点击刷新按钮重放",
    category: "ai",
    Demo: AgentTaskStepsBasic,
    extraSpecimens: [
      {
        slug: "agent-task-steps-embedded",
        name: "曜石深色对话流内嵌态",
        description: "在深色工作台或暗色助手回合中内嵌执行步骤卡，连线与微光对比清晰克制。",
        file: "agent-task-steps/embedded.tsx",
        Demo: AgentTaskStepsEmbeddedDemo,
        directory: false,
      },
      {
        slug: "agent-task-steps-compact-fit",
        name: "窄栏自适应与减少动效终态",
        description: "并排对比 fit 自适应窄栏缩放与 reducedMotion 即时收敛终态。",
        file: "agent-task-steps/compact-fit.tsx",
        Demo: AgentTaskStepsCompactFitDemo,
        directory: false,
      },
    ],
  }),
  createUxDoc({
    slug: "ai-image-generate",
    pascal: "AiImageGenerate",
    title: "AI image generation from noise",
    summary: "输入提示词生成四宫格图像，噪点逐步收敛清晰后可选中单图按同色系继续变体生成。",
    hint: "点击生成图像，选中喜欢的一格后再点击变体",
    category: "ai",
    Demo: AiImageGenerateBasic,
  }),
  createUxDoc({
    slug: "ai-prompt-box",
    pascal: "AiPromptBox",
    title: "AI prompt box",
    summary: "随输入自动向上增高的 AI 对话输入框，发送后流光绕边运行并支持滚轮切换模型。",
    hint: "输入问题后按回车或点击发送，试试切换模型",
    category: "ai",
    Demo: AiPromptBoxBasic,
  }),
  createUxDoc({
    slug: "ai-prompt-hero",
    pascal: "AiPromptHero",
    title: "Rotating-example AI prompt box",
    summary: "带光圈描边与自动轮播示例的首屏 AI 提示词输入框，点击建议词即可填入并生成。",
    hint: "点击下方建议词填入输入框，再按发送查看效果",
    category: "ai",
    Demo: AiPromptHeroBasic,
  }),
  createUxDoc({
    slug: "ai-tldr",
    pascal: "AiTldr",
    title: "AI TL;DR that folds long text",
    summary: "点击总结后光束扫描正文并高亮关键句，随后折叠长文展开三行摘要并支持一键还原。",
    hint: "点击生成摘要，完成后再切换回显示原文",
    category: "ai",
    Demo: AiTldrBasic,
  }),
  createUxDoc({
    slug: "ai-voice-orb",
    pascal: "AiVoiceOrb",
    title: "AI voice orb",
    summary: "语音助手发光球体，每次点击在待机、倾听、思考与说话四种状态间平滑连续过渡。",
    hint: "连续点击球体，依次切换待机、倾听、思考与说话",
    category: "ai",
    Demo: AiVoiceOrbBasic,
    extraSpecimens: [
      {
        slug: "ai-voice-orb-dark-stage",
        name: "曜石夜场声场舞台",
        description: "深色舞台背景下的光学云雾光晕与同心声纹涟漪效果。",
        file: "ai-voice-orb/dark-stage.tsx",
        Demo: AiVoiceOrbDarkStageDemo,
        directory: false,
      },
      {
        slug: "ai-voice-orb-compact-fit",
        name: "浅色与深色声场并排对比",
        description: "通过 fit 属性在浅色与深色双主题声场卡片中同台对比交互质感。",
        file: "ai-voice-orb/compact-fit.tsx",
        Demo: AiVoiceOrbCompactFitDemo,
        directory: false,
      },
    ],
  }),
  createUxDoc({
    slug: "cited-ai-answer",
    pascal: "CitedAiAnswer",
    title: "AI answer with traceable sources",
    summary: "带可溯源编号的 AI 回答，悬停句末编号或下方来源卡片时双向高亮对应句子与原文摘录。",
    hint: "将指针停在句末编号或下方来源卡片上查看对应",
    category: "ai",
    Demo: CitedAiAnswerBasic,
  }),
  createUxDoc({
    slug: "ghost-suggestion",
    pascal: "GhostSuggestion",
    title: "Ghost suggestion",
    summary: "写作停顿时光标后方浮现灰色 AI 续写幽灵文本，按 Tab 键墨水填充采纳或 Esc 取消。",
    hint: "停顿呼出续写，按 Tab 采纳或 Esc 取消",
    category: "ai",
    Demo: GhostSuggestionBasic,
  }),
  createUxDoc({
    slug: "shimmer-gradient-text",
    pascal: "ShimmerGradientText",
    title: "Flowing gradient headline and thinking text",
    summary: "标题高亮词呈现流动渐变色，下方 AI 思考提示自带扫光特效并在作答后切换正文。",
    hint: "切换配色标签后点击提问",
    category: "ai",
    Demo: ShimmerGradientTextBasic,
  }),
  createUxDoc({
    slug: "thinking-shimmer",
    pascal: "ThinkingShimmer",
    title: "Thinking text",
    summary: "自带扫光文字与旋转星标的 AI 思考状态条，点击可展开逐行流式思考过程并在完成后折叠。",
    hint: "点击思考状态条展开或收起",
    category: "ai",
    Demo: ThinkingShimmerBasic,
  }),
  createUxDoc({
    slug: "tool-call-approval",
    pascal: "ToolCallApproval",
    title: "Tool call approval",
    summary:
      "AI 执行终端指令前的审批卡片，允许后收拢为单行运行胶囊并汇报测试结果，支持始终允许标记。",
    hint: "勾选始终允许后点击允许或拒绝",
    category: "ai",
    Demo: ToolCallApprovalBasic,
  }),
  createUxDoc({
    slug: "typing-indicator",
    pascal: "TypingIndicator",
    title: "Streaming AI answer",
    summary: "AI 回复前先呈跳动三点，随后逐词轻柔上浮流式输出正文，并支持中途打断生成或重新作答。",
    hint: "点推荐问题后可中途停止或重答",
    category: "ai",
    Demo: TypingIndicatorBasic,
  }),
  createUxDoc({
    slug: "article-paywall",
    pascal: "ArticlePaywall",
    title: "Mid-article membership paywall",
    summary: "长文读至中段自然渐隐截断并弹出会员付费墙，支持月付年付切换与一键解锁全文。",
    hint: "向下滚动正文至会员卡片，点击免费试用解锁全文",
    category: "commerce",
    Demo: ArticlePaywallBasic,
  }),
  createUxDoc({
    slug: "auto-feature-tabs",
    pascal: "AutoFeatureTabs",
    title: "Auto-advancing feature tabs",
    summary: "带进度条的自动轮播产品特性标签，切换时下方预览屏同步上演对应功能的交互场景。",
    hint: "点击切换不同特性标签，或悬停屏幕区域暂停轮播",
    category: "commerce",
    Demo: AutoFeatureTabsBasic,
  }),
  createUxDoc({
    slug: "avatar-stack-join",
    pascal: "AvatarStackJoin",
    title: "Webinar sign-up card with a growing crowd",
    summary: "带动态增长人群头像堆叠的活动报名卡，悬停可扇形展开姓名并在报名后插入你的头像。",
    hint: "将指针停在头像叠层上查看姓名，再点击立即报名",
    category: "commerce",
    Demo: AvatarStackJoinBasic,
  }),
  createUxDoc({
    slug: "bento-features",
    pascal: "BentoFeatures",
    title: "Living bento feature grid",
    summary: "错落排布的便当盒网格产品特性展示区，悬停每个卡片都会上浮并触发专属微动效演示。",
    hint: "依次将指针悬停在各个卡片上，触发独立动态演示",
    category: "commerce",
    Demo: BentoFeaturesBasic,
  }),
];
