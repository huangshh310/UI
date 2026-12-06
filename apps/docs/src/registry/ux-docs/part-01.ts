/** 交互组件文档分片 01。 */
import { BackToTopRocketBasic } from "@/demos/back-to-top-rocket/basic";
import { BackToTopSupportFabBasic } from "@/demos/back-to-top-support-fab/basic";
import { BookmarkRibbonBasic } from "@/demos/bookmark-ribbon/basic";
import { CommandKButtonBasic } from "@/demos/command-k-button/basic";
import { CopyToCheckBasic } from "@/demos/copy-to-check/basic";
import { FabRadialMenuBasic } from "@/demos/fab-radial-menu/basic";
import { FillProgressDownloadBasic } from "@/demos/fill-progress-download/basic";
import { GooeyFabMenuBasic } from "@/demos/gooey-fab-menu/basic";
import { HoldToDeleteBasic } from "@/demos/hold-to-delete/basic";
import { InkRippleButtonBasic } from "@/demos/ink-ripple-button/basic";
import { LikeHeartBurstBasic } from "@/demos/like-heart-burst/basic";
import { LiquidGlassButtonBasic } from "@/demos/liquid-glass-button/basic";
import { LoadingButtonBasic } from "@/demos/loading-button/basic";
import { MagneticLetterButtonBasic } from "@/demos/magnetic-letter-button/basic";
import { PaperPlaneSendBasic } from "@/demos/paper-plane-send/basic";
import { PlayPauseMorphBasic } from "@/demos/play-pause-morph/basic";
import { RepoStarButtonBasic } from "@/demos/repo-star-button/basic";
import { RollingLabelButtonBasic } from "@/demos/rolling-label-button/basic";
import { SlideToConfirmBasic } from "@/demos/slide-to-confirm/basic";
import { SplitActionButtonBasic } from "@/demos/split-action-button/basic";
import { UndoButtonBasic } from "@/demos/undo-button/basic";
import { VoiceInputButtonBasic } from "@/demos/voice-input-button/basic";
import { VoiceRecordButtonBasic } from "@/demos/voice-record-button/basic";
import { AddressSearchBasic } from "@/demos/address-search/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_01: ComponentDoc[] = [
  createUxDoc({
    slug: "back-to-top-rocket",
    pascal: "BackToTopRocket",
    title: "Rocket back-to-top button",
    summary: "下滑页面后浮现带阅读进度环的返回顶部按钮，点击后箭头化作火箭喷焰升空回顶。",
    hint: "向下滚动文章后，点击右下角的返回顶部按钮",
    category: "buttons",
    Demo: BackToTopRocketBasic,
  }),
  createUxDoc({
    slug: "back-to-top-support-fab",
    pascal: "BackToTopSupportFab",
    title: "Back to top + support buttons",
    summary: "右下角双悬浮按钮组，上方圆环实时显示阅读进度回顶，下方气泡可原地展开客服面板。",
    hint: "先点击返回顶部按钮，再点击下方客服气泡展开",
    category: "buttons",
    Demo: BackToTopSupportFabBasic,
  }),
  createUxDoc({
    slug: "bookmark-ribbon",
    pascal: "BookmarkRibbon",
    title: "Bookmark ribbon",
    summary: "点击时色彩从顶部倾泻填满书签并伴随彩屑弹跳，收藏数量与状态标签同步滚动切换。",
    hint: "点击书签图标完成收藏，再次点击取消收藏",
    category: "buttons",
    Demo: BookmarkRibbonBasic,
  }),
  createUxDoc({
    slug: "command-k-button",
    pascal: "CommandKButton",
    title: "Command K button",
    summary: "带快捷键帽的文档搜索按钮，按下快捷键或点击时键帽依次下沉回弹并向外扩散水波涟漪。",
    hint: "直接点击按钮，或按下键盘上的搜索快捷键触发",
    category: "buttons",
    Demo: CommandKButtonBasic,
  }),
  createUxDoc({
    slug: "copy-to-check",
    pascal: "CopyToCheck",
    title: "Copy button that turns into a check",
    summary: "一键复制安装命令的动态按钮，点击后图标重绘为对勾并伴随扫光掠过命令与已复制气泡提示。",
    hint: "点击右侧复制图标，也可先切换包管理器后再复制",
    category: "buttons",
    Demo: CopyToCheckBasic,
  }),
  createUxDoc({
    slug: "fab-radial-menu",
    pascal: "FabRadialMenu",
    title: "Radial floating button",
    summary: "中心加号悬浮按钮旋转变为关闭图标，同时四个新建操作呈扇形依次弹出供快捷触发。",
    hint: "点击中心加号展开扇形菜单，再选择操作项",
    category: "buttons",
    Demo: FabRadialMenuBasic,
  }),
  createUxDoc({
    slug: "fill-progress-download",
    pascal: "FillProgressDownload",
    title: "Progress download button",
    summary: "下载按钮点击后先化为进度条实时填充，完成后收缩成圆并绘制对勾再展开为已保存状态。",
    hint: "点击下载按钮触发进度，加载中再点可取消",
    category: "buttons",
    Demo: FillProgressDownloadBasic,
  }),
  createUxDoc({
    slug: "gooey-fab-menu",
    pascal: "GooeyFabMenu",
    title: "Gooey menu",
    summary: "融合黏连液体悬浮按钮，点击加号时液滴拉伸分裂出四个快捷操作，收起时则黏合吸回一体。",
    hint: "点击加号按钮分裂出菜单，再点选任意操作",
    category: "buttons",
    Demo: GooeyFabMenuBasic,
  }),
  createUxDoc({
    slug: "hold-to-delete",
    pascal: "HoldToDelete",
    title: "Hold to delete",
    summary:
      "防误触长按删除按钮，持续按住时红色填充逐步蓄满才触发销毁纸张动效，并支持一键撤销恢复。",
    hint: "长按按钮 1.2 秒触发删除，或按住空格键",
    category: "buttons",
    Demo: HoldToDeleteBasic,
  }),
  createUxDoc({
    slug: "ink-ripple-button",
    pascal: "InkRippleButton",
    title: "Ink ripple subscribe button",
    summary: "水墨涟漪订阅按钮从点击落点扩散染色切换状态，同时铃铛轻摇且订阅人数向上滚动加一。",
    hint: "点击按钮任意位置观察从落点扩散的涟漪",
    category: "buttons",
    Demo: InkRippleButtonBasic,
  }),
  createUxDoc({
    slug: "like-heart-burst",
    pascal: "LikeHeartBurst",
    title: "Heart burst like",
    summary: "点赞红心按钮在按下时先下蹲蓄力随后跃起变红，伴随光环与微粒炸裂以及点赞数滚动加一。",
    hint: "点击红心按钮体验炸裂点赞与取消交互",
    category: "buttons",
    Demo: LikeHeartBurstBasic,
  }),
  createUxDoc({
    slug: "liquid-glass-button",
    pascal: "LiquidGlassButton",
    title: "Liquid glass button",
    summary:
      "内含流动光感的液态玻璃胶囊按钮，按下时如水滴收缩进入加载态，完成时再度舒展并呈现对勾。",
    hint: "将指针移近玻璃按钮感受光感，然后点击触发",
    category: "buttons",
    Demo: LiquidGlassButtonBasic,
  }),
  createUxDoc({
    slug: "loading-button",
    pascal: "LoadingButton",
    title: "Loading to done button",
    summary:
      "发布按钮在点击后挤压收缩为旋转加载圆环，完成后先在薄荷绿圆圈内绘出对勾再恢复原始宽度。",
    hint: "点击发布按钮观看收缩加载与完成复位过程",
    category: "buttons",
    Demo: LoadingButtonBasic,
  }),
  createUxDoc({
    slug: "magnetic-letter-button",
    pascal: "MagneticLetterButton",
    title: "Magnetic arrow button",
    summary:
      "磁性视差箭头按钮，按钮与文字按不同深度向指针吸附，悬停时右侧圆点漫满按钮且点击箭矢穿出。",
    hint: "在按钮上方缓慢移动指针感受磁吸，再点击",
    category: "buttons",
    Demo: MagneticLetterButtonBasic,
  }),
  createUxDoc({
    slug: "paper-plane-send",
    pascal: "PaperPlaneSend",
    title: "Paper plane send button",
    summary:
      "纸飞机发送按钮点击后飞机起飞盘旋并留下虚线轨迹，进度环化为对勾同时消息气泡滑入聊天区。",
    hint: "点击发送按钮或在输入框内按回车触发",
    category: "buttons",
    Demo: PaperPlaneSendBasic,
  }),
  createUxDoc({
    slug: "play-pause-morph",
    pascal: "PlayPauseMorph",
    title: "Play–pause morph",
    summary:
      "播放暂停变形按钮将三角裂变为双竖线，播放时外环与声波同步填充推进，支持点击波形直接跳转。",
    hint: "点击中心按钮播放，点击或拖拽波形寻址",
    category: "buttons",
    Demo: PlayPauseMorphBasic,
  }),
  createUxDoc({
    slug: "repo-star-button",
    pascal: "RepoStarButton",
    title: "Open-source star button with star history",
    summary:
      "开源标星按钮入场时绘制年度趋势线，点击标星后五角星旋转填色且计数滚增，并在曲线末端弹出气泡。",
    hint: "点击下方标星按钮观察计数与趋势图联动",
    category: "buttons",
    Demo: RepoStarButtonBasic,
  }),
  createUxDoc({
    slug: "rolling-label-button",
    pascal: "RollingLabelButton",
    title: "Rolling label button",
    summary:
      "字符滚动动效按钮在悬停时字母依次上翻且箭头滑出再入，点击后底部色彩升起填充为持久选中状态。",
    hint: "移入移出按钮观察文字滚动，点击切换状态",
    category: "buttons",
    Demo: RollingLabelButtonBasic,
  }),
  createUxDoc({
    slug: "slide-to-confirm",
    pascal: "SlideToConfirm",
    title: "Slide to confirm",
    summary: "带扫光引导的滑动支付确认轨道，滑到底部自动压缩为绿色完成胶囊并绘出对勾。",
    hint: "向右滑到底部或中途松手",
    category: "buttons",
    Demo: SlideToConfirmBasic,
  }),
  createUxDoc({
    slug: "split-action-button",
    pascal: "SplitActionButton",
    title: "Split action button",
    summary: "集成了主操作与下拉菜单的拆分按钮，选定方式后可直接触发按钮内嵌进度与完成态。",
    hint: "点击右侧箭头选方式再执行",
    category: "buttons",
    Demo: SplitActionButtonBasic,
  }),
  createUxDoc({
    slug: "undo-button",
    pascal: "UndoButton",
    title: "Undo button",
    summary:
      "删除列表项时底部弹出的五秒倒计时撤销胶囊按钮，点击可将条目弹回原位，悬停时暂停倒计时。",
    hint: "删除一行后点击底部撤销按钮",
    category: "buttons",
    Demo: UndoButtonBasic,
  }),
  createUxDoc({
    slug: "voice-input-button",
    pascal: "VoiceInputButton",
    title: "Voice input button",
    summary: "点击麦克风按钮后拉伸为带声波与计时的录音胶囊，停止后收缩为逐词上浮的转写文本气泡。",
    hint: "点击麦克风录音再点击停止",
    category: "buttons",
    Demo: VoiceInputButtonBasic,
  }),
  createUxDoc({
    slug: "voice-record-button",
    pascal: "VoiceRecordButton",
    title: "Slide-to-cancel voice recorder",
    summary:
      "按住麦克风开始录音并实时展现音量波形，左滑可抛入垃圾桶取消录音，松手则直接发送语音消息。",
    hint: "按住按钮松手发送或左滑取消",
    category: "buttons",
    Demo: VoiceRecordButtonBasic,
  }),
  createUxDoc({
    slug: "address-search",
    pascal: "AddressSearch",
    title: "Search-to-fill shipping address",
    summary: "输入街道名即展开高匹配度地址列表，选中后自动填入邮编与地址并聚焦门牌输入。",
    hint: "在地址栏输入街道名称，从下拉列表中选择一项",
    category: "forms",
    Demo: AddressSearchBasic,
  }),
];
