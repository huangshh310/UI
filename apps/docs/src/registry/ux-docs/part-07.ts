/** 交互组件文档分片 07。 */
import { ScrollUnderlineTabsBasic } from "@/demos/scroll-underline-tabs/basic";
import { ScrollspyTocBasic } from "@/demos/scrollspy-toc/basic";
import { SiteFooterBasic } from "@/demos/site-footer/basic";
import { SlidingTabsPillBasic } from "@/demos/sliding-tabs-pill/basic";
import { SplitCurtainMenuBasic } from "@/demos/split-curtain-menu/basic";
import { TabsSlidingIndicatorBasic } from "@/demos/tabs-sliding-indicator/basic";
import { UnderlineStylesBasic } from "@/demos/underline-styles/basic";
import { VerticalRailExpandBasic } from "@/demos/vertical-rail-expand/basic";
import { WizardStepperBasic } from "@/demos/wizard-stepper/basic";
import { AccordionImagePanelsBasic } from "@/demos/accordion-image-panels/basic";
import { BlurUpGalleryBasic } from "@/demos/blur-up-gallery/basic";
import { BoardingPassBasic } from "@/demos/boarding-pass/basic";
import { ChangelogFilterBasic } from "@/demos/changelog-filter/basic";
import { CircularProgressCountBasic } from "@/demos/circular-progress-count/basic";
import { CompassCalibrationBasic } from "@/demos/compass-calibration/basic";
import { DockingMiniPlayerBasic } from "@/demos/docking-mini-player/basic";
import { DragCardCarouselBasic } from "@/demos/drag-card-carousel/basic";
import { EditorialHoverRevealBasic } from "@/demos/editorial-hover-reveal/basic";
import { EmptyOnboardingBasic } from "@/demos/empty-onboarding/basic";
import { EmptyStateFloatBasic } from "@/demos/empty-state-float/basic";
import { ErrorRetryBasic } from "@/demos/error-retry/basic";
import { FilterShuffleGridBasic } from "@/demos/filter-shuffle-grid/basic";
import { FlipClockTimerBasic } from "@/demos/flip-clock-timer/basic";
import { FlipInfoCardBasic } from "@/demos/flip-info-card/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_07: ComponentDoc[] = [
  createUxDoc({
    slug: "scroll-underline-tabs",
    pascal: "ScrollUnderlineTabs",
    title: "Swipe-linked underline tabs",
    summary:
      "滑动联动下划线选项卡在横向划动卡片时将指示线跟手拉伸至下一标签，选中标签自动居中且两端渐隐提示。",
    hint: "左右滑动文章卡片，或点击及方向键切标签",
    category: "navigation",
    Demo: ScrollUnderlineTabsBasic,
  }),
  createUxDoc({
    slug: "scrollspy-toc",
    pascal: "ScrollspyToc",
    title: "Scroll-following table of contents",
    summary:
      "滚动监听目录大纲实时加深当前阅读章节条目，右侧垂直指示条随可视范围跨章节伸缩并支持平滑跳转。",
    hint: "滚动左侧正文，或点击右侧目录条目跳转",
    category: "navigation",
    Demo: ScrollspyTocBasic,
  }),
  createUxDoc({
    slug: "site-footer",
    pascal: "SiteFooter",
    title: "Footer",
    summary: "包含品牌标识、分组链接与社交图标的页脚，悬停时下划线展开且图标上浮变色。",
    hint: "将指针移至链接与图标上",
    category: "navigation",
    Demo: SiteFooterBasic,
  }),
  createUxDoc({
    slug: "sliding-tabs-pill",
    pascal: "SlidingTabsPill",
    title: "Sliding pill tabs",
    summary: "切换标签时黑色胶囊指示器弹性拉伸滑移，下方列表按切换方向逐行滑入展示。",
    hint: "点击切换标签或用方向键",
    category: "navigation",
    Demo: SlidingTabsPillBasic,
  }),
  createUxDoc({
    slug: "split-curtain-menu",
    pascal: "SplitCurtainMenu",
    title: "Split-curtain menu",
    summary: "悬停或聚焦菜单文字时字母上下幕布裂开，露出夹层说明且开口幅度随指针位置变化。",
    hint: "上下移动指针经过菜单文字",
    category: "navigation",
    Demo: SplitCurtainMenuBasic,
  }),
  createUxDoc({
    slug: "tabs-sliding-indicator",
    pascal: "TabsSlidingIndicator",
    title: "Tabs",
    summary: "三段式分段标签页，切换时高亮指示块呈果冻弹性拉伸滑过，下方内容沿对应方向滑入。",
    hint: "点击标签或用方向键切换",
    category: "navigation",
    Demo: TabsSlidingIndicatorBasic,
  }),
  createUxDoc({
    slug: "underline-styles",
    pascal: "UnderlineStyles",
    title: "Five underline hovers",
    summary:
      "集中展示左进右出、中心扩散、波浪、双线交叉与圆点延展五种悬停与聚焦下划线动效的导航链接。",
    hint: "依次将指针悬停在各链接上",
    category: "navigation",
    Demo: UnderlineStylesBasic,
  }),
  createUxDoc({
    slug: "vertical-rail-expand",
    pascal: "VerticalRailExpand",
    title: "Expanding side rail",
    summary:
      "可一键展开宽度的侧边导航栏，图标旁依次滑出菜单名称并推开右侧视图，高亮块随选中项垂直滑移。",
    hint: "点顶部箭头展开并切换导航项",
    category: "navigation",
    Demo: VerticalRailExpandBasic,
  }),
  createUxDoc({
    slug: "wizard-stepper",
    pascal: "WizardStepper",
    title: "Step-by-step wizard",
    summary:
      "分步向导步骤条，前进时连接线填满并把已完成圆圈转为对勾，内容按方向滑入且支持点旧步骤回退。",
    hint: "点击上下步或已完成圆圈跳转",
    category: "navigation",
    Demo: WizardStepperBasic,
  }),
  createUxDoc({
    slug: "accordion-image-panels",
    pascal: "AccordionImagePanels",
    title: "Side-expanding photo panels",
    summary: "悬停五条竖排图片面板中的任意一条即可横向展开详情，其余面板自动收窄。",
    hint: "悬停或点击图片条，也可用左右方向键切换",
    category: "display",
    Demo: AccordionImagePanelsBasic,
  }),
  createUxDoc({
    slug: "blur-up-gallery",
    pascal: "BlurUpGallery",
    title: "Blur-up photo loading",
    summary: "渐进式模糊加载画廊，先呈现低清占位与进度条并在加载完成瞬间锐化定格与浮现标题。",
    hint: "点击重新加载，再开启慢速网络开关慢放加载过程",
    category: "display",
    Demo: BlurUpGalleryBasic,
  }),
  createUxDoc({
    slug: "boarding-pass",
    pascal: "BoardingPass",
    title: "Boarding pass",
    summary: "具备 3D 视差倾斜与全息光泽的登机牌卡片，拖拽右侧虚线副券可沿齿孔撕下并回弹。",
    hint: "在卡片上移动指针，再向右拖拽撕下右侧座位副券",
    category: "display",
    Demo: BoardingPassBasic,
  }),
  createUxDoc({
    slug: "changelog-filter",
    pascal: "ChangelogFilter",
    title: "Filterable changelog",
    summary: "按时间线排布的产品更新日志页，切换新增、优化或修复筛选标签时其余条目平滑折叠收起。",
    hint: "点击顶部类型筛选标签过滤日志，再上下滚动浏览",
    category: "display",
    Demo: ChangelogFilterBasic,
  }),
  createUxDoc({
    slug: "circular-progress-count",
    pascal: "CircularProgressCount",
    title: "Install progress on the icon",
    summary: "图标表面覆有顺时针消退暗幕的安装进度指示器，支持点击暂停并在完成后弹跳弹出打开按钮。",
    hint: "点击安装中的图标暂停或继续，完成后可重新安装",
    category: "display",
    Demo: CircularProgressCountBasic,
  }),
  createUxDoc({
    slug: "compass-calibration",
    pascal: "CompassCalibration",
    title: "Compass calibration",
    summary: "对比传感器读数与参考航向偏差的指南针组件，调整参考角度并点击校准即可将指针归零对齐。",
    hint: "拖动参考航向滑块制造偏差，再点击校准按钮对齐",
    category: "display",
    Demo: CompassCalibrationBasic,
  }),
  createUxDoc({
    slug: "docking-mini-player",
    pascal: "DockingMiniPlayer",
    title: "Mini player that docks on scroll",
    summary:
      "页面下滚离开视口时自动缩为底部迷你播放条的播客播放器，保持播放进度且点击即可回顶展开。",
    hint: "先点击播放再向下滚动页面，然后点击底部迷你条",
    category: "display",
    Demo: DockingMiniPlayerBasic,
  }),
  createUxDoc({
    slug: "drag-card-carousel",
    pascal: "DragCardCarousel",
    title: "Drag-and-snap card carousel",
    summary: "支持惯性拖拽与自动吸附的横向卡片轮播，配合顶部箭头与底部进度条实时指示位置。",
    hint: "左右拖拽卡片列表，或点击箭头切换卡片",
    category: "display",
    Demo: DragCardCarouselBasic,
  }),
  createUxDoc({
    slug: "editorial-hover-reveal",
    pascal: "EditorialHoverReveal",
    title: "Layered editorial card",
    summary: "具备多层景深视差的编辑推荐卡片，悬停时标题上移并展开内容摘要与阅读按钮。",
    hint: "移动指针感受景深，悬停展开摘要或点击收藏",
    category: "display",
    Demo: EditorialHoverRevealBasic,
  }),
  createUxDoc({
    slug: "empty-onboarding",
    pascal: "EmptyOnboarding",
    title: "First-run empty state",
    summary: "工作区首次启动空状态界面，轻盈漂浮的文件夹在创建首个项目时会吸入文档并绽放星光。",
    hint: "点击创建首个项目按钮体验入袋动效",
    category: "display",
    Demo: EmptyOnboardingBasic,
  }),
  createUxDoc({
    slug: "empty-state-float",
    pascal: "EmptyStateFloat",
    title: "Empty folder that swallows paper",
    summary: "空状态文件夹会随模板悬停探出纸张，选择后吞入模板生成列表，清空后再度恢复漂浮。",
    hint: "悬停并点击模板创建项目，清空列表可还原",
    category: "display",
    Demo: EmptyStateFloatBasic,
  }),
  createUxDoc({
    slug: "error-retry",
    pascal: "ErrorRetry",
    title: "Error widget that plugs back in",
    summary: "加载失败的插头组件带自动重试倒计时环，连接成功时插头插回亮起绿灯并展开图表。",
    hint: "等待自动倒计时或点击立即重试，第二次可连上",
    category: "display",
    Demo: ErrorRetryBasic,
  }),
  createUxDoc({
    slug: "filter-shuffle-grid",
    pascal: "FilterShuffleGrid",
    title: "Filter-and-reflow gallery",
    summary: "筛选图库时未匹配图块缩放退场，其余图块平滑前移补位重排并滚动更新剩余数量统计。",
    hint: "点击顶部形状筛选标签观察图块重排动效",
    category: "display",
    Demo: FilterShuffleGridBasic,
  }),
  createUxDoc({
    slug: "flip-clock-timer",
    pascal: "FlipClockTimer",
    title: "Folding flip timer",
    summary: "机械翻页倒计时器，仅变动数字执行折叶翻转，最后十秒变橙提示并在结束时轻震提醒。",
    hint: "选择 15 秒并点击开始，运行中可点加一分钟",
    category: "display",
    Demo: FlipClockTimerBasic,
  }),
  createUxDoc({
    slug: "flip-info-card",
    pascal: "FlipInfoCard",
    title: "Flip-around membership card",
    summary: "支持 3D 拖拽翻转的会员卡，正面全息光泽随倾角流动，锁定后卡片转为灰度沉降状态。",
    hint: "左右拖拽或点击翻转卡片，下方可切换锁定",
    category: "display",
    Demo: FlipInfoCardBasic,
  }),
];
