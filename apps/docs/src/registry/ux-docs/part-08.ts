/** 交互组件文档分片 08。 */
import { GlassMusicPlayerBasic } from "@/demos/glass-music-player/basic";
import { GridListFlipBasic } from "@/demos/grid-list-flip/basic";
import { ImageCompareSliderBasic } from "@/demos/image-compare-slider/basic";
import { ImageLightboxZoomBasic } from "@/demos/image-lightbox-zoom/basic";
import { IndeterminateBarBasic } from "@/demos/indeterminate-bar/basic";
import { InstallCommandTabsBasic } from "@/demos/install-command-tabs/basic";
import { LinearStepsProgressBasic } from "@/demos/linear-steps-progress/basic";
import { MusicPlayerCardBasic } from "@/demos/music-player-card/basic";
import { NoResultsSearchBasic } from "@/demos/no-results-search/basic";
import { NotFound404Basic } from "@/demos/not-found-404/basic";
import { OrbitSpinnerBasic } from "@/demos/orbit-spinner/basic";
import { PipCornerThrowBasic } from "@/demos/pip-corner-throw/basic";
import { PixelDissolveSliderBasic } from "@/demos/pixel-dissolve-slider/basic";
import { ProfileFollowCardBasic } from "@/demos/profile-follow-card/basic";
import { PullToRefreshBasic } from "@/demos/pull-to-refresh/basic";
import { QrShareCardBasic } from "@/demos/qr-share-card/basic";
import { ReadAloudBasic } from "@/demos/read-aloud/basic";
import { ReadingProgressArticleBasic } from "@/demos/reading-progress-article/basic";
import { RingDrawCheckBasic } from "@/demos/ring-draw-check/basic";
import { SchemaRelationshipsBasic } from "@/demos/schema-relationships/basic";
import { SitePreloaderBasic } from "@/demos/site-preloader/basic";
import { SkeletonCardsBasic } from "@/demos/skeleton-cards/basic";
import { SkeletonToContentBasic } from "@/demos/skeleton-to-content/basic";
import { SortFlipListBasic } from "@/demos/sort-flip-list/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_08: ComponentDoc[] = [
  createUxDoc({
    slug: "glass-music-player",
    pascal: "GlassMusicPlayer",
    title: "Glass music player",
    summary: "以专辑封面色调为背光的毛玻璃迷你音乐播放器，播放时封面弹性放大且进度条可拖拽调节。",
    hint: "点击播放按钮启动动效，并左右拖动进度条",
    category: "display",
    Demo: GlassMusicPlayerBasic,
  }),
  createUxDoc({
    slug: "grid-list-flip",
    pascal: "GridListFlip",
    title: "Grid-to-list morph",
    summary:
      "网格与列表视图平滑变形切换器，切换时图片无缝位移缩放，并在落位后淡入列表专属描述文案。",
    hint: "点击右上角按钮在网格与列表视图之间切换",
    category: "display",
    Demo: GridListFlipBasic,
  }),
  createUxDoc({
    slug: "image-compare-slider",
    pascal: "ImageCompareSlider",
    title: "Day–night compare slider",
    summary:
      "昼夜同景图片对比滑块，拖拽中手柄放大且支持点击画面任意位置弹性跳转，靠近标签时自动淡出。",
    hint: "左右拖拽对比或点击任意位置，双击居中对齐",
    category: "display",
    Demo: ImageCompareSliderBasic,
  }),
  createUxDoc({
    slug: "image-lightbox-zoom",
    pascal: "ImageLightboxZoom",
    title: "Thumbnail-to-lightbox zoom",
    summary: "缩略图平滑放大为全屏灯箱预览器，支持双击局部缩放拖拽、左右滑切图片以及下拉关闭还原。",
    hint: "点击图片打开灯箱，双击缩放或左右滑动切换",
    category: "display",
    Demo: ImageLightboxZoomBasic,
  }),
  createUxDoc({
    slug: "indeterminate-bar",
    pascal: "IndeterminateBar",
    title: "Queue bar turning into progress",
    summary: "从不确定排队状态平滑过渡为真实进度的构建条，日志逐行变绿打勾并同步切换状态徽章配色。",
    hint: "观察部署从排队到完成的变化，可点击重新部署",
    category: "display",
    Demo: IndeterminateBarBasic,
  }),
  createUxDoc({
    slug: "install-command-tabs",
    pascal: "InstallCommandTabs",
    title: "Install command tabs by package manager",
    summary: "包管理器安装命令选项卡，切换时滑块跟随且仅渐变重写差异字符，复制后展开后续引导代码。",
    hint: "切换不同包管理器标签，并点击复制安装命令",
    category: "display",
    Demo: InstallCommandTabsBasic,
  }),
  createUxDoc({
    slug: "linear-steps-progress",
    pascal: "LinearStepsProgress",
    title: "Delivery steps with a truck",
    summary:
      "小货车沿物流路径驶向各节点并点亮路面的步骤进度条，底部日志实时推入并在抵达时亮出终点旗。",
    hint: "点击下一步观察货车行进，到达后可重新演示",
    category: "display",
    Demo: LinearStepsProgressBasic,
  }),
  createUxDoc({
    slug: "music-player-card",
    pascal: "MusicPlayerCard",
    title: "Vinyl record player card",
    summary: "黑胶唱片机播放卡片，点击播放时唱片滑出旋转且唱针落下，支持切歌换封面与进度条拖拽。",
    hint: "点击播放观看唱片滑出，试试切歌与拖进度",
    category: "display",
    Demo: MusicPlayerCardBasic,
  }),
  createUxDoc({
    slug: "no-results-search",
    pascal: "NoResultsSearch",
    title: "Empty search that loosens filters",
    summary: "无结果空搜索页面可自动测算移除各筛选条件后的结果数，支持拼写纠错建议与一键放宽过滤。",
    hint: "点击提示中的结果数按钮或筛选标签叉号",
    category: "display",
    Demo: NoResultsSearchBasic,
  }),
  createUxDoc({
    slug: "not-found-404",
    pascal: "NotFound404",
    title: "404 that fixes the typo",
    summary:
      "创意 404 页面将中间零设为跟随光标的指南针，点选相近路径后自动修正地址栏并翻转为 200。",
    hint: "移动光标转动指南针，点下方地址修正拼写",
    category: "display",
    Demo: NotFound404Basic,
  }),
  createUxDoc({
    slug: "orbit-spinner",
    pascal: "OrbitSpinner",
    title: "Orbit sync spinner",
    summary:
      "多轨道行星环绕同步加载动效，核心呼吸发光并更新阶段计数，同步完成时轨道收拢化为波纹对勾。",
    hint: "等待同步完成，也可点击取消或重新同步",
    category: "display",
    Demo: OrbitSpinnerBasic,
  }),
  createUxDoc({
    slug: "pip-corner-throw",
    pascal: "PipCornerThrow",
    title: "Picture-in-picture corner throw",
    summary:
      "画中画小窗投掷交互，最小化后播放器缩至右下角，拖拽甩出可按速度吸附至四角或半贴边隐藏。",
    hint: "点击最小化后拖拽甩动小窗至四角或边缘",
    category: "display",
    Demo: PipCornerThrowBasic,
  }),
  createUxDoc({
    slug: "pixel-dissolve-slider",
    pascal: "PixelDissolveSlider",
    title: "Pixel-dissolve photo transition",
    summary:
      "像素溶解切图轮播器将画面拆分为网格逐块浮现新照片，并支持切换波浪、中心扩散或随机传播模式。",
    hint: "用下方箭头换图并在右侧选择扩散模式",
    category: "display",
    Demo: PixelDissolveSliderBasic,
  }),
  createUxDoc({
    slug: "profile-follow-card",
    pascal: "ProfileFollowCard",
    title: "Follow profile card",
    summary:
      "个人资料关注卡片点击关注后转为已关注状态并滚动变更数字，下方列表同步切换为相似用户推荐。",
    hint: "点击关注观察变化，悬停或再点可取消关注",
    category: "display",
    Demo: ProfileFollowCardBasic,
  }),
  createUxDoc({
    slug: "pull-to-refresh",
    pascal: "PullToRefresh",
    title: "Pull to refresh",
    summary:
      "下拉刷新列表提供阻尼橡皮筋手感与进度环旋转反馈，越过阈值松手后旋转加载并从顶部滑入新动态。",
    hint: "向下拖拽列表后松手，或按 R 键及右上角",
    category: "display",
    Demo: PullToRefreshBasic,
  }),
  createUxDoc({
    slug: "qr-share-card",
    pascal: "QrShareCard",
    title: "QR code share",
    summary:
      "二维码链接分享卡片实时编码生成可扫码的 SVG 图形并带入场扫描光束，点击复制后转为绿色对勾。",
    hint: "点击复制链接按钮，也可用手机扫码打开",
    category: "display",
    Demo: QrShareCardBasic,
  }),
  createUxDoc({
    slug: "read-aloud",
    pascal: "ReadAloud",
    title: "Read aloud",
    summary:
      "逐词同步高亮朗读播放器，播放时文字按语速从左向右填色并伴随下划线推进，点击任意单词可跳转。",
    hint: "点击播放试试中途暂停续播或点单词跳转",
    category: "display",
    Demo: ReadAloudBasic,
  }),
  createUxDoc({
    slug: "reading-progress-article",
    pascal: "ReadingProgressArticle",
    title: "Reading-progress article card",
    summary:
      "文章阅读进度卡片随滚动同步填充顶部细线与右侧圆环并倒数剩余时间，目录标签跟随切换且触底打勾。",
    hint: "滚动阅读文章，或点击顶部目录标签跳转",
    category: "display",
    Demo: ReadingProgressArticleBasic,
  }),
  createUxDoc({
    slug: "ring-draw-check",
    pascal: "RingDrawCheck",
    title: "Payment ring and check",
    summary:
      "支付进度圆环动效，点击支付后按钮收缩并绘制圆环依次点亮步骤，满环转绿打勾后从下方滑出电子收据。",
    hint: "点击支付按钮观察进度环，完成后可重播",
    category: "display",
    Demo: RingDrawCheckBasic,
  }),
  createUxDoc({
    slug: "schema-relationships",
    pascal: "SchemaRelationships",
    title: "Table relation map",
    summary:
      "数据库表关联图谱展示各表间的主外键连线，点击任意数据表即可仅高亮其关联路径并在下方显示连接键。",
    hint: "点击订单等数据表查看其外键关联链路",
    category: "display",
    Demo: SchemaRelationshipsBasic,
  }),
  createUxDoc({
    slug: "site-preloader",
    pascal: "SitePreloader",
    title: "Count-up site preloader",
    summary: "百分比计数配合进度条升至满值后，加载遮罩上下对开退场并依次展现首屏内容。",
    hint: "点击右下角重新加载观看",
    category: "display",
    Demo: SitePreloaderBasic,
  }),
  createUxDoc({
    slug: "skeleton-cards",
    pascal: "SkeletonCards",
    title: "Skeleton card",
    summary: "内容加载期间以等位闪烁骨架屏占位，数据就绪后封面、标题与作者依次淡入呈现。",
    hint: "点击下方刷新按钮重新加载",
    category: "display",
    Demo: SkeletonCardsBasic,
  }),
  createUxDoc({
    slug: "skeleton-to-content",
    pascal: "SkeletonToContent",
    title: "Skeleton that blooms into a post",
    summary: "单束扫光掠过灰色骨架屏后自上而下渐显真实动态，图片从模糊逐步过渡为清晰。",
    hint: "点击右上角按钮重放加载",
    category: "display",
    Demo: SkeletonToContentBasic,
  }),
  createUxDoc({
    slug: "sort-flip-list",
    pascal: "SortFlipList",
    title: "Sort list with flying rows",
    summary: "切换排序规则时列表行按升降分层平滑飞移重排，并按移动跨度高亮当前排序数值。",
    hint: "点击表头切换排序维度与方向",
    category: "display",
    Demo: SortFlipListBasic,
  }),
];
