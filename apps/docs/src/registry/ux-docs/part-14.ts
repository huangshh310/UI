/** 交互组件文档分片 14。 */
import { ForceNetworkBasic } from "@/demos/force-network/basic";
import { GiftBoxBasic } from "@/demos/gift-box/basic";
import { GlitchTitleBasic } from "@/demos/glitch-title/basic";
import { GlowBorderCardsBasic } from "@/demos/glow-border-cards/basic";
import { HandAnnotationsBasic } from "@/demos/hand-annotations/basic";
import { HorizontalPinTrackBasic } from "@/demos/horizontal-pin-track/basic";
import { HoverPreviewListBasic } from "@/demos/hover-preview-list/basic";
import { HoverScrubThumbsBasic } from "@/demos/hover-scrub-thumbs/basic";
import { InfiniteFeedBasic } from "@/demos/infinite-feed/basic";
import { KeyholeZoomBasic } from "@/demos/keyhole-zoom/basic";
import { KineticCaptionsBasic } from "@/demos/kinetic-captions/basic";
import { LaptopLidBasic } from "@/demos/laptop-lid/basic";
import { LettersScatterBasic } from "@/demos/letters-scatter/basic";
import { LevelUpXpBasic } from "@/demos/level-up-xp/basic";
import { LineMaskRevealBasic } from "@/demos/line-mask-reveal/basic";
import { MapClustersBasic } from "@/demos/map-clusters/basic";
import { MarkerHighlightBasic } from "@/demos/marker-highlight/basic";
import { MorphingCursorBasic } from "@/demos/morphing-cursor/basic";
import { PageFlipBookletBasic } from "@/demos/page-flip-booklet/basic";
import { ParallaxMountainsBasic } from "@/demos/parallax-mountains/basic";
import { ParticleNetworkBasic } from "@/demos/particle-network/basic";
import { ParticleTextBasic } from "@/demos/particle-text/basic";
import { PhotoTrailBasic } from "@/demos/photo-trail/basic";
import { PrizeWheelBasic } from "@/demos/prize-wheel/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_14: ComponentDoc[] = [
  createUxDoc({
    slug: "force-network",
    pascal: "ForceNetwork",
    title: "Springy relationship network",
    summary: "弹性关系网络图以弹簧连线关联各圈层好友，支持拖拽甩动并点击节点聚焦其直连关系。",
    hint: "拖拽节点晃动网络，点击节点查看直连好友",
    category: "motion",
    Demo: ForceNetworkBasic,
  }),
  createUxDoc({
    slug: "gift-box",
    pascal: "GiftBox",
    title: "Unribbon-and-open gift box",
    summary: "点击系有丝带的礼盒时蝴蝶结缓缓解开、盒盖掀翻并伴随星光升起礼券，再次点击可逆向打包。",
    hint: "点击礼盒拆开礼物，再点重新打包按钮还原",
    category: "motion",
    Demo: GiftBoxBasic,
  }),
  createUxDoc({
    slug: "glitch-title",
    pascal: "GlitchTitle",
    title: "Glitching signal title",
    summary: "故障信号文字特效将标题切片错位并分离红青色差通道，支持开启持续不稳定抖动与强度调节。",
    hint: "点击标题触发一次故障，或开启不稳定模式调强度",
    category: "motion",
    Demo: GlitchTitleBasic,
  }),
  createUxDoc({
    slug: "glow-border-cards",
    pascal: "GlowBorderCards",
    title: "Cursor-lit glowing card borders",
    summary: "暗色网格卡片随指针位置点亮柔和边框光晕，光线还会跨越间隙照亮相邻卡片边缘如同一盏灯。",
    hint: "在卡片之间缓慢移动指针观察跨卡片光晕联动",
    category: "motion",
    Demo: GlowBorderCardsBasic,
  }),
  createUxDoc({
    slug: "hand-annotations",
    pascal: "HandAnnotations",
    title: "Hand-drawn annotations",
    summary: "为句子关键词绘制带双遍笔触的手绘下划线、圆圈、方框与删除线，切换样式会逆向擦除重绘。",
    hint: "点击下方不同标注样式，重选当前样式可重绘",
    category: "motion",
    Demo: HandAnnotationsBasic,
  }),
  createUxDoc({
    slug: "horizontal-pin-track",
    pascal: "HorizontalPinTrack",
    title: "Vertical scroll, horizontal track",
    summary: "纵向滚动驱动的横向钉住轨道，卡片内容随纵滚横向平移并伴随大号数字错层视差与进度指示。",
    hint: "在卡片内向下滚动，浏览完末张后恢复纵向滚动",
    category: "motion",
    Demo: HorizontalPinTrackBasic,
  }),
  createUxDoc({
    slug: "hover-preview-list",
    pascal: "HoverPreviewList",
    title: "Photo-following work list",
    summary:
      "悬停大字项目列表时预览图随指针滞后跟随并随移动方向微倾，切换行时图片条同步平滑上下滑动。",
    hint: "在列表行之间缓慢上下移动指针预览对应图片",
    category: "motion",
    Demo: HoverPreviewListBasic,
  }),
  createUxDoc({
    slug: "hover-scrub-thumbs",
    pascal: "HoverScrubThumbs",
    title: "Hover-scrub video previews",
    summary: "指针在视频缩略图上左右滑动即可无点击预览关键帧画面，下方同步显示进度条与悬浮时间戳。",
    hint: "在视频缩略图上左右移动指针快速预览画面",
    category: "motion",
    Demo: HoverScrubThumbsBasic,
  }),
  createUxDoc({
    slug: "infinite-feed",
    pascal: "InfiniteFeed",
    title: "Endlessly appending feed",
    summary:
      "触底自动加载新卡片的无限信息流，上方积攒新动态时滑出提示胶囊，点击可平滑回顶并高亮新帖。",
    hint: "滚动到底部加载更多，出现新动态胶囊时点击",
    category: "motion",
    Demo: InfiniteFeedBasic,
  }),
  createUxDoc({
    slug: "keyhole-zoom",
    pascal: "KeyholeZoom",
    title: "Zoom through the keyhole",
    summary: "随滚动推进穿越钥匙孔的镜头缩放转场，门板逐步虚化退出后展现星空夜景与闪烁标题文案。",
    hint: "在卡片内部上下滚动体验穿越钥匙孔视效",
    category: "motion",
    Demo: KeyholeZoomBasic,
  }),
  createUxDoc({
    slug: "kinetic-captions",
    pascal: "KineticCaptions",
    title: "Word-by-word kinetic captions",
    summary:
      "随语音节拍逐词弹入的动态字幕播放器，重点词汇放大高亮，句末整行折叠切换并伴随声波起伏。",
    hint: "点击画面或播放按钮启停字幕，可随时重播",
    category: "motion",
    Demo: KineticCaptionsBasic,
  }),
  createUxDoc({
    slug: "laptop-lid",
    pascal: "LaptopLid",
    title: "Laptop that wakes when opened",
    summary: "可交互 3D 笔记本电脑，掀开屏幕跨过阈值即触发开机进度条、桌面亮起与键盘背光呼吸效果。",
    hint: "上下拖拽掀开或合上笔记本盖，点击直接开合",
    category: "motion",
    Demo: LaptopLidBasic,
  }),
  createUxDoc({
    slug: "letters-scatter",
    pascal: "LettersScatter",
    title: "Scatter and reassemble letters",
    summary: "物理碰撞散射重组标题，点击使字母四散弹壁后再归位，也支持单独抓起某个字母甩出后回弹。",
    hint: "点击整词散射重组，或单独拖拽甩出某个字母",
    category: "motion",
    Demo: LettersScatterBasic,
  }),
  createUxDoc({
    slug: "level-up-xp",
    pascal: "LevelUpXp",
    title: "Fill-to-level-up XP bar",
    summary:
      "游戏化经验条升级组件，完成动作后经验数值飞入蓄满进度条，溢出部分直接顺延并触发升级光环。",
    hint: "连续点击下方活动按钮积累经验直到触发升级",
    category: "motion",
    Demo: LevelUpXpBasic,
  }),
  createUxDoc({
    slug: "line-mask-reveal",
    pascal: "LineMaskReveal",
    title: "Line-by-line mask reveal headline",
    summary:
      "逐行从隐形遮罩下升起的宣传标题，末行落定后手绘下划线紧随勾勒，切换文案时上下错峰交替。",
    hint: "使用右下角箭头切换文案，或点击重播按钮",
    category: "motion",
    Demo: LineMaskRevealBasic,
  }),
  createUxDoc({
    slug: "map-clusters",
    pascal: "MapClusters",
    title: "Splitting map clusters",
    summary:
      "地图聚合点随缩放层级动态拆分与聚拢，拖拽平移地图或点击聚合圆圈可逐级下钻查看单店评分。",
    hint: "点击加减号缩放或直接拖拽地图，点击聚合点",
    category: "motion",
    Demo: MapClustersBasic,
  }),
  createUxDoc({
    slug: "marker-highlight",
    pascal: "MarkerHighlight",
    title: "Sweeping highlighter",
    summary:
      "荧光笔从左到右依次扫过段落中的重点短语并按实际字长与换行分段着色，支持换色渗染与重绘。",
    hint: "点击下方更换荧光笔颜色，或点击重绘按钮",
    category: "motion",
    Demo: MarkerHighlightBasic,
  }),
  createUxDoc({
    slug: "morphing-cursor",
    pascal: "MorphingCursor",
    title: "Target-shaped morphing cursor",
    summary:
      "弹性圆点光标随悬停元素自动变形：包裹按钮轮廓、在文本处化为竖线、在图片上放大为查看圆环。",
    hint: "移动光标依次经过按钮、文字、图片与链接",
    category: "motion",
    Demo: MorphingCursorBasic,
  }),
  createUxDoc({
    slug: "page-flip-booklet",
    pascal: "PageFlipBooklet",
    title: "Page flip",
    summary: "仿真纸张翻页旅行手账，悬停翘起页角，拖拽或点击即可呈现随弧度变化的光影卷曲翻页效果。",
    hint: "点击右侧页面或向左拖拽体验拟真翻页",
    category: "motion",
    Demo: PageFlipBookletBasic,
  }),
  createUxDoc({
    slug: "parallax-mountains",
    pascal: "ParallaxMountains",
    title: "Layered mountain parallax",
    summary: "滚动视差山景画卷随页面滚动让天空、群山与森林错速移动，落日缓缓沉入山后并过渡为暮色。",
    hint: "在卡片内部上下滚动查看多层视差与日落",
    category: "motion",
    Demo: ParallaxMountainsBasic,
  }),
  createUxDoc({
    slug: "particle-network",
    pascal: "ParticleNetwork",
    title: "Cursor-linked constellation mesh",
    summary:
      "动态星座粒子网格在微粒靠近时自动连线，光标加入连线并吸引粒子，点击任意处可迸发新粒子。",
    hint: "移动光标吸引连线，点击空白处迸发粒子",
    category: "motion",
    Demo: ParticleNetworkBasic,
  }),
  createUxDoc({
    slug: "particle-text",
    pascal: "ParticleText",
    title: "Particles that form words",
    summary:
      "光点粒子文字汇集动画使微粒弹性聚合成词，光标靠近时自动散开避让，点击可重组切换下一词汇。",
    hint: "移动光标驱散字母粒子，点击切换新词汇",
    category: "motion",
    Demo: ParticleTextBasic,
  }),
  createUxDoc({
    slug: "photo-trail",
    pascal: "PhotoTrail",
    title: "Cursor-dropped photo trail",
    summary:
      "光标轨迹掉落照片特效，移动鼠标沿途散落倾斜照片随后缩小消散，点击可在原地扇形展开一组。",
    hint: "大幅度划动光标并在任意位置点击展开",
    category: "motion",
    Demo: PhotoTrailBasic,
  }),
  createUxDoc({
    slug: "prize-wheel",
    pascal: "PrizeWheel",
    title: "Flick-to-spin prize wheel",
    summary:
      "惯性手势抽奖转盘支持按力度拨动或按钮启动，顶部指针随分区边界依次弹拨并在停稳后高亮中奖区。",
    hint: "拖拽拨动转盘或点击旋转体验惯性减速",
    category: "motion",
    Demo: PrizeWheelBasic,
  }),
];
