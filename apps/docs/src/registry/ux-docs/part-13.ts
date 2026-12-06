/** 交互组件文档分片 13。 */
import { ShadowBasic } from "@/demos/shadow/basic";
import { SnappingBasic } from "@/demos/snapping/basic";
import { SpacingBasic } from "@/demos/spacing/basic";
import { SplitPaneBasic } from "@/demos/split-pane/basic";
import { SpreadsheetCellsBasic } from "@/demos/spreadsheet-cells/basic";
import { TableColumnsBasic } from "@/demos/table-columns/basic";
import { TimezoneBasic } from "@/demos/timezone/basic";
import { TranscriptCorrectionBasic } from "@/demos/transcript-correction/basic";
import { TypographyBasic } from "@/demos/typography/basic";
import { WaveLoopEditorBasic } from "@/demos/wave-loop-editor/basic";
import { ZOrderBasic } from "@/demos/z-order/basic";
import { AchievementBadgesBasic } from "@/demos/achievement-badges/basic";
import { AdventDoorsBasic } from "@/demos/advent-doors/basic";
import { AuroraMeshBasic } from "@/demos/aurora-mesh/basic";
import { BlindsSliceSliderBasic } from "@/demos/blinds-slice-slider/basic";
import { BlurInQuoteBasic } from "@/demos/blur-in-quote/basic";
import { ChapterNumberRollBasic } from "@/demos/chapter-number-roll/basic";
import { CircularTextBadgeBasic } from "@/demos/circular-text-badge/basic";
import { ClipRevealPhotosBasic } from "@/demos/clip-reveal-photos/basic";
import { DirectionAwareTilesBasic } from "@/demos/direction-aware-tiles/basic";
import { DotGlobeBasic } from "@/demos/dot-globe/basic";
import { DotGridWaveBasic } from "@/demos/dot-grid-wave/basic";
import { ExplodedAssemblyBasic } from "@/demos/exploded-assembly/basic";
import { FlowFieldBasic } from "@/demos/flow-field/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_13: ComponentDoc[] = [
  createUxDoc({
    slug: "shadow",
    pascal: "Shadow",
    title: "Layered shadows",
    summary: "结合贴合接触阴影与宽幅环境阴影的层级示例，拖动滑块可按比例抬升卡片高度。",
    hint: "拖动层级高度滑块查看变化",
    category: "editors",
    Demo: ShadowBasic,
  }),
  createUxDoc({
    slug: "snapping",
    pascal: "Snapping",
    title: "Snap guides",
    summary: "拖动图形靠近画布中心时自动出现参考线并吸附对齐，按回车键可直接居中。",
    hint: "拖动图形至中心或按回车",
    category: "editors",
    Demo: SnappingBasic,
  }),
  createUxDoc({
    slug: "spacing",
    pascal: "Spacing",
    title: "Spacing ruler",
    summary: "可视化调节两个元素间距的标尺工具，拖动滑块时标注线与像素数值实时联动更新。",
    hint: "拖动滑块调整元素间距",
    category: "editors",
    Demo: SpacingBasic,
  }),
  createUxDoc({
    slug: "split-pane",
    pascal: "SplitPane",
    title: "Split workspace",
    summary: "支持文档与预览并排展示的分栏工作区，可通过拖拽分割线或键盘方向键调整比例。",
    hint: "左右拖动分割线或用方向键",
    category: "editors",
    Demo: SplitPaneBasic,
  }),
  createUxDoc({
    slug: "spreadsheet-cells",
    pascal: "SpreadsheetCells",
    title: "Calculating cells",
    summary: "支持实时计算汇总的轻量表格单元格，修改任意数值后每列小计与总计同步刷新。",
    hint: "点击数字单元格修改数值",
    category: "editors",
    Demo: SpreadsheetCellsBasic,
  }),
  createUxDoc({
    slug: "table-columns",
    pascal: "TableColumns",
    title: "Column order editor",
    summary: "点击表头即可弹出菜单调整列顺序或隐藏列，选择后表格视图立即按新配置重绘。",
    hint: "点击表头隐藏或前移该列",
    category: "editors",
    Demo: TableColumnsBasic,
  }),
  createUxDoc({
    slug: "timezone",
    pascal: "Timezone",
    title: "Time zone overlap",
    summary:
      "同时对齐首尔、伦敦与纽约三地时间的会议时段规划器，拖动世界标准时间即可查看工作状态重合。",
    hint: "拖动时间滑块寻找重合工作时段",
    category: "editors",
    Demo: TimezoneBasic,
  }),
  createUxDoc({
    slug: "transcript-correction",
    pascal: "TranscriptCorrection",
    title: "Word-level transcript fix",
    summary: "逐词绑定时间戳的语音转写校对编辑器，点击波形下方任意错词即可就地修正而不打乱时间轴。",
    hint: "点击波形下方的单个词语修改",
    category: "editors",
    Demo: TranscriptCorrectionBasic,
  }),
  createUxDoc({
    slug: "typography",
    pascal: "Typography",
    title: "Type specimen",
    summary:
      "用于直观对比不同字重视觉效果的字体样本展板，拖动字重滑块即可同步更新上下双行字号预览。",
    hint: "拖动字重滑块对比字形粗细",
    category: "editors",
    Demo: TypographyBasic,
  }),
  createUxDoc({
    slug: "wave-loop-editor",
    pascal: "WaveLoopEditor",
    title: "Audio loop region",
    summary:
      "用于在音频波形上标记循环播放区间的编辑器，拖动左右手柄实时重算时长并支持开启局部循环。",
    hint: "拖动区间手柄或点击循环按钮",
    category: "editors",
    Demo: WaveLoopEditorBasic,
  }),
  createUxDoc({
    slug: "z-order",
    pascal: "ZOrder",
    title: "Layer stacking order",
    summary:
      "用于调整三个重叠图层堆叠顺序的控制面板，点击下方图层即可将其置顶并向读屏器播报最新层级。",
    hint: "点击底层图块置顶或按箭头键",
    category: "editors",
    Demo: ZOrderBasic,
  }),
  createUxDoc({
    slug: "achievement-badges",
    pascal: "AchievementBadges",
    title: "Glowing unlockable badges",
    summary: "解锁成就徽章时进度条蓄满、挂锁弹飞并迸发扫光火花，已解锁徽章支持点击翻转。",
    hint: "点击解锁徽章，再点击已解锁徽章查看背面",
    category: "motion",
    Demo: AchievementBadgesBasic,
  }),
  createUxDoc({
    slug: "advent-doors",
    pascal: "AdventDoors",
    title: "One-door-a-day advent calendar",
    summary: "倒数日历中可按日期推开今日及之前的小门查看惊喜，未到日期的小门会带锁抖动。",
    hint: "点击今日及之前的日历小门，也试试未来的小门",
    category: "motion",
    Demo: AdventDoorsBasic,
  }),
  createUxDoc({
    slug: "aurora-mesh",
    pascal: "AuroraMesh",
    title: "Cursor-following aurora background",
    summary: "五层极光色块随指针缓慢漂移并带颗粒质感，切换色板时背景色彩柔和渐融过渡。",
    hint: "在背景上移动指针，并切换右上角的极光配色方案",
    category: "motion",
    Demo: AuroraMeshBasic,
  }),
  createUxDoc({
    slug: "blinds-slice-slider",
    pascal: "BlindsSliceSlider",
    title: "Venetian-blind slide flip",
    summary: "切换幻灯片时画面分裂为八条竖向百叶窗依次翻转，边缘随角度变暗呈现出立体厚度感。",
    hint: "点击左右箭头或底部圆点，观察百叶窗翻转切图",
    category: "motion",
    Demo: BlindsSliceSliderBasic,
  }),
  createUxDoc({
    slug: "blur-in-quote",
    pascal: "BlurInQuote",
    title: "Word-by-word focus quote",
    summary: "名言文字逐词从模糊散景聚拢清晰落位，切换时前句虚化散开而作者名由下方滑入。",
    hint: "使用箭头或圆点切换引言，悬停可暂停自动轮播",
    category: "motion",
    Demo: BlurInQuoteBasic,
  }),
  createUxDoc({
    slug: "chapter-number-roll",
    pascal: "ChapterNumberRoll",
    title: "Rolling chapter numbers",
    summary: "随右侧正文滚动连续滚动的巨型章节数字，搭配下方阅读进度环与向上滑入的章节标题。",
    hint: "上下滚动右侧文章正文，观察左侧数字与标题联动",
    category: "motion",
    Demo: ChapterNumberRollBasic,
  }),
  createUxDoc({
    slug: "circular-text-badge",
    pascal: "CircularTextBadge",
    title: "Spinning circular text badge",
    summary: "沿圆周缓缓旋转的环形文字徽章，悬停加速而移出后惯性缓停，点击可逐字替换新文案。",
    hint: "悬停徽章加速旋转，点击中心区域切换环形文字",
    category: "motion",
    Demo: CircularTextBadgeBasic,
  }),
  createUxDoc({
    slug: "clip-reveal-photos",
    pascal: "ClipRevealPhotos",
    title: "Widening photo reveal",
    summary: "随滚动从中心窄缝向两侧拉开呈现的照片视效，图片微缩逼近并在展开完成时浮现标题说明。",
    hint: "在卡片内上下滚动，观察照片从中心窄缝展开",
    category: "motion",
    Demo: ClipRevealPhotosBasic,
  }),
  createUxDoc({
    slug: "direction-aware-tiles",
    pascal: "DirectionAwareTiles",
    title: "Enter-side overlay tiles",
    summary: "能感知指针切入与离开方向的项目瓷砖网格，说明遮罩总从进入一侧滑入并顺着离开一侧抽离。",
    hint: "从上下左右不同方向将指针划过各个项目瓷砖",
    category: "motion",
    Demo: DirectionAwareTilesBasic,
  }),
  createUxDoc({
    slug: "dot-globe",
    pascal: "DotGlobe",
    title: "Live dotted globe",
    summary: "点阵地球持续旋转并散发城市访问涟漪，支持惯性拖拽转动与悬停查看访客数据。",
    hint: "横向拖拽旋转地球，悬停城市圆点查看数据",
    category: "motion",
    Demo: DotGlobeBasic,
  }),
  createUxDoc({
    slug: "dot-grid-wave",
    pascal: "DotGridWave",
    title: "Dot grid waves from the cursor",
    summary: "指针掠过点阵时触发局部色彩波纹扩散，点击画布则释放全场叠加扩散的脉冲波。",
    hint: "在点阵上移动指针，点击释放全屏波纹",
    category: "motion",
    Demo: DotGridWaveBasic,
  }),
  createUxDoc({
    slug: "exploded-assembly",
    pascal: "ExplodedAssembly",
    title: "Device that assembles on scroll",
    summary: "手机各硬件层以爆炸图悬浮并附带标注，向下滚动页面时逐层锁合组装并点亮屏幕。",
    hint: "在卡片内向下滚动完成组装，向上滚还原",
    category: "motion",
    Demo: ExplodedAssemblyBasic,
  }),
  createUxDoc({
    slug: "flow-field",
    pascal: "FlowField",
    title: "Swirling flow field",
    summary: "生成式粒子流场画布，无数微粒沿无形气流滑行留下丝滑轨迹，悬停可汇聚为局部漩涡。",
    hint: "悬停画布生成局部漩涡，点击可切换配色重绘",
    category: "motion",
    Demo: FlowFieldBasic,
  }),
];
