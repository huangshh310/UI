/** 交互组件文档分片 15。 */
import { ProductLoupeBasic } from "@/demos/product-loupe/basic";
import { ProximityWeightBasic } from "@/demos/proximity-weight/basic";
import { PullCordLampBasic } from "@/demos/pull-cord-lamp/basic";
import { ReadingFocusBasic } from "@/demos/reading-focus/basic";
import { ScratchCardBasic } from "@/demos/scratch-card/basic";
import { ScrollDrawRouteBasic } from "@/demos/scroll-draw-route/basic";
import { ScrollExpandVideoBasic } from "@/demos/scroll-expand-video/basic";
import { ScrollMarqueeRowsBasic } from "@/demos/scroll-marquee-rows/basic";
import { SecretTextMaskBasic } from "@/demos/secret-text-mask/basic";
import { SectionColorShiftBasic } from "@/demos/section-color-shift/basic";
import { SodaCanBasic } from "@/demos/soda-can/basic";
import { SpoilerRevealBasic } from "@/demos/spoiler-reveal/basic";
import { SpringTunerBasic } from "@/demos/spring-tuner/basic";
import { StaggerRevealGridBasic } from "@/demos/stagger-reveal-grid/basic";
import { StarfieldWarpBasic } from "@/demos/starfield-warp/basic";
import { StickyPhoneScreensBasic } from "@/demos/sticky-phone-screens/basic";
import { StickyStackCardsBasic } from "@/demos/sticky-stack-cards/basic";
import { StreakFlameBasic } from "@/demos/streak-flame/basic";
import { SuccessBurstBasic } from "@/demos/success-burst/basic";
import { TextOnWavePathBasic } from "@/demos/text-on-wave-path/basic";
import { TextScrambleDecodeBasic } from "@/demos/text-scramble-decode/basic";
import { TileFlipWaveBasic } from "@/demos/tile-flip-wave/basic";
import { TiltToFlatScreenBasic } from "@/demos/tilt-to-flat-screen/basic";
import { TimelineLightUpBasic } from "@/demos/timeline-light-up/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_15: ComponentDoc[] = [
  createUxDoc({
    slug: "product-loupe",
    pascal: "ProductLoupe",
    title: "Watch under the loupe",
    summary:
      "腕表微距放大镜特效让圆形镜面紧随光标清晰放大表盘细节与走动秒针，点击可在两档倍率间切换。",
    hint: "在腕表上移动光标查看细节，点击切倍率",
    category: "motion",
    Demo: ProductLoupeBasic,
  }),
  createUxDoc({
    slug: "proximity-weight",
    pascal: "ProximityWeight",
    title: "Proximity-weighted letters",
    summary:
      "距离感应可变字重标题使字母随光标距离平滑变粗而不引起行宽晃动，点击可切换为近细远粗反转模式。",
    hint: "在标题上缓慢移动光标，点击切换反转模式",
    category: "motion",
    Demo: ProximityWeightBasic,
  }),
  createUxDoc({
    slug: "pull-cord-lamp",
    pascal: "PullCordLamp",
    title: "Pull cord light",
    summary:
      "物理弹簧拉线吊灯，下拉木珠松手后拉绳与灯罩随之弹性摇摆，灯泡轻闪后倾泻暖光，再拉则缓缓熄灭。",
    hint: "向下拖拽绳端木珠后松手开关灯",
    category: "motion",
    Demo: PullCordLampBasic,
  }),
  createUxDoc({
    slug: "reading-focus",
    pascal: "ReadingFocus",
    title: "Sentence-following reading focus",
    summary:
      "句级聚焦阅读特效仅让当前句子保持清晰而淡化其余内容，左侧指示条随句高弹性滑移并更新句序计数。",
    hint: "悬停文中句子，或点击后用上下键切换焦点",
    category: "motion",
    Demo: ReadingFocusBasic,
  }),
  createUxDoc({
    slug: "scratch-card",
    pascal: "ScratchCard",
    title: "Coin-scratch instant ticket",
    summary:
      "仿真刮刮乐卡片在光标擦拭银色涂层时伴随碎屑飞溅，刮开过半后自动揭开底图并在中奖时绽放彩带礼花。",
    hint: "移动光标来回擦拭银色涂层刮开查看奖项",
    category: "motion",
    Demo: ScratchCardBasic,
  }),
  createUxDoc({
    slug: "scroll-draw-route",
    pascal: "ScrollDrawRoute",
    title: "Scroll-drawn travel route",
    summary:
      "滚动绘制旅行航线特效随页面下滚逐步绘出路径并引导飞机转向飞行，到达站点时自动展开城市与日期卡。",
    hint: "在卡片内上下滚动观看航线绘制与站点卡",
    category: "motion",
    Demo: ScrollDrawRouteBasic,
  }),
  createUxDoc({
    slug: "scroll-expand-video",
    pascal: "ScrollExpandVideo",
    title: "Scroll-to-fill intro video",
    summary:
      "滚动吸顶扩屏视频在向下滚动时固定位置并向两侧拓宽，铺满画幅后自动切换为播放态并上升显示字幕条。",
    hint: "在卡片内向下滚动观看视频放大并播放",
    category: "motion",
    Demo: ScrollExpandVideoBasic,
  }),
  createUxDoc({
    slug: "scroll-marquee-rows",
    pascal: "ScrollMarqueeRows",
    title: "Scroll-driven marquee rows",
    summary:
      "滚动驱动三行大字跑马灯默认反方向缓行，快速滚动时字行随之加速倾斜，向上滚动则反转当前漂移方向。",
    hint: "在卡片内快速上下滚动观察文字加速转向",
    category: "motion",
    Demo: ScrollMarqueeRowsBasic,
  }),
  createUxDoc({
    slug: "secret-text-mask",
    pascal: "SecretTextMask",
    title: "Hidden line inside the cursor",
    summary:
      "光标透视隐藏文字遮罩随鼠标移动圆形视窗显露反色语句，快速移动产生拉伸拖影，点击可全屏显露全句。",
    hint: "移动光标寻找隐藏语句，点击可全屏显露",
    category: "motion",
    Demo: SecretTextMaskBasic,
  }),
  createUxDoc({
    slug: "section-color-shift",
    pascal: "SectionColorShift",
    title: "Background that shifts per section",
    summary: "随页面滚动平滑过渡整屏背景色调，居中固定的罐体同步旋转并切换口味标签。",
    hint: "在卡片内向下滚动页面",
    category: "motion",
    Demo: SectionColorShiftBasic,
  }),
  createUxDoc({
    slug: "soda-can",
    pascal: "SodaCan",
    title: "Spin-and-open soda can",
    summary: "支持横向拖拽旋转的 3D 圆柱饮料罐，可切换多种口味贴图并在拉环开启时冒出气泡。",
    hint: "横向拖拽罐体或点击开启",
    category: "motion",
    Demo: SodaCanBasic,
  }),
  createUxDoc({
    slug: "spoiler-reveal",
    pascal: "SpoilerReveal",
    title: "Tap-to-reveal spoiler cover",
    summary: "将剧透文字遮盖在闪烁沙粒下方，点击后沙粒自触点向四周散开并渐显完整内容。",
    hint: "点击气泡中闪烁的遮挡区域",
    category: "motion",
    Demo: SpoilerRevealBasic,
  }),
  createUxDoc({
    slug: "spring-tuner",
    pascal: "SpringTuner",
    title: "Spring tuning bench",
    summary: "可实时调节刚度与阻尼的弹簧物理调试台，拖拽滑块释放后下方同步绘制位移波形。",
    hint: "拖动滑块释放或切换预设",
    category: "motion",
    Demo: SpringTunerBasic,
  }),
  createUxDoc({
    slug: "stagger-reveal-grid",
    pascal: "StaggerRevealGrid",
    title: "Staggered scroll-in feature cards",
    summary: "滚动进入视口时卡片自左向右错峰上浮入场，图标轻微弹性缩放且标题下划线同步绘出。",
    hint: "在容器内向下滚动查看入场",
    category: "motion",
    Demo: StaggerRevealGridBasic,
  }),
  createUxDoc({
    slug: "starfield-warp",
    pascal: "StarfieldWarp",
    title: "Hold-to-warp starfield",
    summary: "从中心迎面飞驰而来的星空粒子画布，长按加速拉长星轨并偏蓝跃迁，移动指针可微调方向。",
    hint: "长按屏幕加速并移动指针",
    category: "motion",
    Demo: StarfieldWarpBasic,
  }),
  createUxDoc({
    slug: "sticky-phone-screens",
    pascal: "StickyPhoneScreens",
    title: "Phone screens that follow the text",
    summary: "左侧手机模型固定居中，随右侧功能文案滚动平滑推入对应界面并伴随轻微倾斜回正。",
    hint: "上下滚动右侧功能说明文字",
    category: "motion",
    Demo: StickyPhoneScreensBasic,
  }),
  createUxDoc({
    slug: "sticky-stack-cards",
    pascal: "StickyStackCards",
    title: "Shrinking sticky card stack",
    summary: "滚动时卡片依次吸顶停留，后续卡片滑盖上来时底层卡片逐步缩放变暗并退入阶梯层叠。",
    hint: "在容器内向下滚动查看层叠",
    category: "motion",
    Demo: StickyStackCardsBasic,
  }),
  createUxDoc({
    slug: "streak-flame",
    pascal: "StreakFlame",
    title: "Growing streak flame",
    summary: "点亮今日打卡格后中央三层摇曳火焰跃升放大并迸发火星，集满一周后亮起全勤徽章。",
    hint: "点击今日完成按钮延续火焰",
    category: "motion",
    Demo: StreakFlameBasic,
  }),
  createUxDoc({
    slug: "success-burst",
    pascal: "SuccessBurst",
    title: "Celebration when every task is done",
    summary: "勾选待办触发粒子迸溅与进度推进，全部完成后撒下彩带并升起徽章与连胜数字庆祝页。",
    hint: "勾选剩余任务触发完成庆祝",
    category: "motion",
    Demo: SuccessBurstBasic,
  }),
  createUxDoc({
    slug: "text-on-wave-path",
    pascal: "TextOnWavePath",
    title: "Text flowing along a wave",
    summary: "沿起伏波浪曲线持续流动的字符路径动画，输入任意文字并调节波幅与流速即可实时重绘。",
    hint: "输入自定义文字并调节波浪滑块",
    category: "motion",
    Demo: TextOnWavePathBasic,
  }),
  createUxDoc({
    slug: "text-scramble-decode",
    pascal: "TextScrambleDecode",
    title: "Scramble-decoding headline",
    summary: "切换文案时所有字符位先随机乱码跳动再从左向右逐个解码落定，支持悬停重播与三档速度。",
    hint: "切换语句、悬停标题或调速度",
    category: "motion",
    Demo: TextScrambleDecodeBasic,
  }),
  createUxDoc({
    slug: "tile-flip-wave",
    pascal: "TileFlipWave",
    title: "Wave-flipping tile picture",
    summary:
      "六十四块拼接画格随点击波纹依次朝波动方向翻转切换背面画面，指针掠过时瓦片微微迎向抬起。",
    hint: "点击画面任意位置或滑过方块",
    category: "motion",
    Demo: TileFlipWaveBasic,
  }),
  createUxDoc({
    slug: "tilt-to-flat-screen",
    pascal: "TiltToFlatScreen",
    title: "Tilt-to-flat product screen",
    summary: "随页面下滑逐渐由仰角倾倒拉直放平并放大加深投影的产品屏，放平后内部图表柱条随即升起。",
    hint: "向下滚动观看屏幕直立放平",
    category: "motion",
    Demo: TiltToFlatScreenBasic,
  }),
  createUxDoc({
    slug: "timeline-light-up",
    pascal: "TimelineLightUp",
    title: "Timeline that lights up",
    summary:
      "随页面向下滚动自顶向下点亮居中发光时间轴，触达节点时点亮圆点并从两侧交替滑入年份卡片。",
    hint: "在卡片内上下滚动触发点亮",
    category: "motion",
    Demo: TimelineLightUpBasic,
  }),
];
