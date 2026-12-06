/** 交互组件文档分片 12。 */
import { GanttBasic } from "@/demos/gantt/basic";
import { GradientStopsBasic } from "@/demos/gradient-stops/basic";
import { GridComposerBasic } from "@/demos/grid-composer/basic";
import { HistoryUndoRedoBasic } from "@/demos/history-undo-redo/basic";
import { ImageOptimizerBasic } from "@/demos/image-optimizer/basic";
import { JsonTreeBasic } from "@/demos/json-tree/basic";
import { KanbanDragBasic } from "@/demos/kanban-drag/basic";
import { LineCleanerBasic } from "@/demos/line-cleaner/basic";
import { MarkdownPreviewBasic } from "@/demos/markdown-preview/basic";
import { MergeConflictBasic } from "@/demos/merge-conflict/basic";
import { MinimapBasic } from "@/demos/minimap/basic";
import { PaletteGeneratorBasic } from "@/demos/palette-generator/basic";
import { PathPenBasic } from "@/demos/path-pen/basic";
import { PhraseAlignmentBasic } from "@/demos/phrase-alignment/basic";
import { PixelEditorBasic } from "@/demos/pixel-editor/basic";
import { RedactionEditorBasic } from "@/demos/redaction-editor/basic";
import { RegexTesterBasic } from "@/demos/regex-tester/basic";
import { ResponsivePreviewBasic } from "@/demos/responsive-preview/basic";
import { RevisionFilmstripBasic } from "@/demos/revision-filmstrip/basic";
import { RichTextBasic } from "@/demos/rich-text/basic";
import { RuleBuilderBasic } from "@/demos/rule-builder/basic";
import { SeatMapBasic } from "@/demos/seat-map/basic";
import { SeoPreviewBasic } from "@/demos/seo-preview/basic";
import { SequencerBasic } from "@/demos/sequencer/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_12: ComponentDoc[] = [
  createUxDoc({
    slug: "gantt",
    pascal: "Gantt",
    title: "Task duration editor",
    summary: "周视图任务工期甘特编辑器，拖拽色条可调整开始日期，拖拽尾端手柄可伸缩任务持续天数。",
    hint: "拖拽紫色任务条或末端手柄调整，也支持方向键",
    category: "editors",
    Demo: GanttBasic,
  }),
  createUxDoc({
    slug: "gradient-stops",
    pascal: "GradientStops",
    title: "Gradient stops",
    summary:
      "三色渐变中间色标位置编辑器，左右拖动圆点手柄即可调整色彩过渡重心并实时显示位置百分比。",
    hint: "左右拖动中间色标手柄，也支持方向键与 Esc",
    category: "editors",
    Demo: GradientStopsBasic,
  }),
  createUxDoc({
    slug: "grid-composer",
    pascal: "GridComposer",
    title: "Grid layout builder",
    summary: "响应式网格布局编排器，滑动调整列数时四个内容区块会自动重排流动到对应的新网格位置。",
    hint: "拖动列数滑块观察四个区块的自动重排",
    category: "editors",
    Demo: GridComposerBasic,
  }),
  createUxDoc({
    slug: "history-undo-redo",
    pascal: "HistoryUndoRedo",
    title: "Branching edit history",
    summary:
      "分支式编辑历史树组件，撤销后进行新修改会保留原有分支而非丢弃，点击任意历史节点可无损回溯。",
    hint: "编辑图形并撤销后做新修改，点击节点可跳转",
    category: "editors",
    Demo: HistoryUndoRedoBasic,
  }),
  createUxDoc({
    slug: "image-optimizer",
    pascal: "ImageOptimizer",
    title: "Image optimizer with shrinking size",
    summary: "图片压缩对比工具，切换格式与调节画质时体积条即时收缩，拖动分界线可对照画质。",
    hint: "切换图片格式、调节画质滑块并拖动对比线",
    category: "editors",
    Demo: ImageOptimizerBasic,
  }),
  createUxDoc({
    slug: "json-tree",
    pascal: "JsonTree",
    title: "JSON value tree",
    summary: "嵌套结构 JSON 值树编辑器，根据字符串、数字与布尔类型自动匹配控件以保持原数据类型。",
    hint: "直接修改节点值，或点击布尔开关切换状态",
    category: "editors",
    Demo: JsonTreeBasic,
  }),
  createUxDoc({
    slug: "kanban-drag",
    pascal: "KanbanDrag",
    title: "Drag-to-move kanban cards",
    summary:
      "可拖拽排序的任务看板，抓取卡片微倾抬起并在目标列预留落位空隙，移入完成列自动划线打勾。",
    hint: "拖起任意任务卡片并将其放入其他状态列中",
    category: "editors",
    Demo: KanbanDragBasic,
  }),
  createUxDoc({
    slug: "line-cleaner",
    pascal: "LineCleaner",
    title: "Line tidier",
    summary: "列表文本行快速清理工具，一键依次去除多余空格、删除重复项并排序，支持快捷键撤销还原。",
    hint: "依次点击去空格、去重与排序按钮整理列表",
    category: "editors",
    Demo: LineCleanerBasic,
  }),
  createUxDoc({
    slug: "markdown-preview",
    pascal: "MarkdownPreview",
    title: "Markdown twin note",
    summary: "单页双面 Markdown 笔记，点击编辑即可在原地切换源码编辑态与标题列表渲染预览态。",
    hint: "点击编辑按钮修改源码，再切回渲染预览视图",
    category: "editors",
    Demo: MarkdownPreviewBasic,
  }),
  createUxDoc({
    slug: "merge-conflict",
    pascal: "MergeConflict",
    title: "Conflict sentence merge",
    summary: "文本冲突行合并视图，逐行选择保留己方或团队版本后即可在原地实时拼接生成最终文档。",
    hint: "为每处冲突行点击选择要保留的句子",
    category: "editors",
    Demo: MergeConflictBasic,
  }),
  createUxDoc({
    slug: "minimap",
    pascal: "Minimap",
    title: "Canvas minimap",
    summary: "大画板视口配全局缩略小地图，拖拽紫色视口框或按方向键即可同步平移主画布显示区域。",
    hint: "拖拽小地图中的紫色选框，按 Esc 复位",
    category: "editors",
    Demo: MinimapBasic,
  }),
  createUxDoc({
    slug: "palette-generator",
    pascal: "PaletteGenerator",
    title: "Shuffle-to-generate color palette",
    summary:
      "五色条配色生成器，锁定心仪色条后洗牌仅刷新其余颜色，点击色条可复制色值并在下方实时预览。",
    hint: "点击洗牌生成配色，锁定色条后再试一次",
    category: "editors",
    Demo: PaletteGeneratorBasic,
  }),
  createUxDoc({
    slug: "path-pen",
    pascal: "PathPen",
    title: "Vector pen path",
    summary:
      "矢量钢笔路径编辑器，拖拽虚线两端的圆形控制手柄即可实时调整曲线弯曲度，也支持键盘微调。",
    hint: "拖拽圆形控制点塑形，聚焦后按 Esc 重置",
    category: "editors",
    Demo: PathPenBasic,
  }),
  createUxDoc({
    slug: "phrase-alignment",
    pascal: "PhraseAlignment",
    title: "Translation phrase pairing",
    summary:
      "双语短语翻译对齐工具，先点选左侧源语言短语再点击右侧对应译文，即可赋予相同序号完成配对。",
    hint: "先点左侧源短语，再点右侧对应译文配对",
    category: "editors",
    Demo: PhraseAlignmentBasic,
  }),
  createUxDoc({
    slug: "pixel-editor",
    pascal: "PixelEditor",
    title: "Pixel icon workbench",
    summary:
      "基于 8×8 网格的像素图标绘制工作台，点击或连续拖拽方格即可填色与擦除，轻松绘制极简图标。",
    hint: "点击或拖拽网格绘制，按 Esc 恢复原图",
    category: "editors",
    Demo: PixelEditorBasic,
  }),
  createUxDoc({
    slug: "redaction-editor",
    pascal: "RedactionEditor",
    title: "Document redaction",
    summary:
      "文档敏感信息涂黑编辑器，点击高亮标注的姓名或邮箱片段即可将其涂黑隐藏，再次点击可恢复显示。",
    hint: "点击高亮的姓名或邮箱切换涂黑与还原",
    category: "editors",
    Demo: RedactionEditorBasic,
  }),
  createUxDoc({
    slug: "regex-tester",
    pascal: "RegexTester",
    title: "Regex playground",
    summary:
      "正则表达式测试工具随输入实时在下方文本中高亮匹配片段、统计命中总数并及时标示语法错误。",
    hint: "修改表达式如 B34 或 [a-z]+ 查看匹配",
    category: "editors",
    Demo: RegexTesterBasic,
  }),
  createUxDoc({
    slug: "responsive-preview",
    pascal: "ResponsivePreview",
    title: "Drag-to-resize responsive preview",
    summary:
      "响应式视口预览器支持切换设备尺寸或拖拽右缘手柄改变宽度，跨过断点时标尺闪烁且页面栅格自动重排。",
    hint: "切换设备预设或拖拽预览框右侧手柄缩放",
    category: "editors",
    Demo: ResponsivePreviewBasic,
  }),
  createUxDoc({
    slug: "revision-filmstrip",
    pascal: "RevisionFilmstrip",
    title: "Version filmstrip",
    summary:
      "文档历史版本胶片条展示过往修订缩略图，点选任意版本即可切换大图预览并一键恢复为当前最新版本。",
    hint: "点选下方历史版本帧，再点击恢复此版本",
    category: "editors",
    Demo: RevisionFilmstripBasic,
  }),
  createUxDoc({
    slug: "rich-text",
    pascal: "RichText",
    title: "Selection formatting",
    summary:
      "富文本选区格式化工具栏可对所选文字或整段应用加粗、斜体与对齐方式，各按钮实时同步当前样式态。",
    hint: "选中一段文本后点击加粗或居中对齐按钮",
    category: "editors",
    Demo: RichTextBasic,
  }),
  createUxDoc({
    slug: "rule-builder",
    pascal: "RuleBuilder",
    title: "Condition branch builder",
    summary:
      "受众筛选条件分支编辑器，通过且或逻辑组合购买次数与地域条件，修改条件值或逻辑符即刻重算人数。",
    hint: "点击逻辑词切换且或，或修改条件阈值",
    category: "editors",
    Demo: RuleBuilderBasic,
  }),
  createUxDoc({
    slug: "seat-map",
    pascal: "SeatMap",
    title: "Theater seat map",
    summary:
      "剧场选座交互地图支持点选空闲座位锁定及再次点击释放，下方实时统计已选席位与总价且屏蔽已售座位。",
    hint: "点击空闲座位选座或取消，叉号席位不可选",
    category: "editors",
    Demo: SeatMapBasic,
  }),
  createUxDoc({
    slug: "seo-preview",
    pascal: "SeoPreview",
    title: "Live search result preview",
    summary: "输入页面标题与描述时实时更新搜索结果和链接分享预览，并在超长时标红截断。",
    hint: "输入标题并切换分享预览",
    category: "editors",
    Demo: SeoPreviewBasic,
  }),
  createUxDoc({
    slug: "sequencer",
    pascal: "Sequencer",
    title: "Rhythm step sequencer",
    summary: "支持底鼓、军鼓和踩镲的三行八步鼓机编曲器，点击步格即可编排节奏并播放。",
    hint: "点亮节拍格子后点击播放",
    category: "editors",
    Demo: SequencerBasic,
  }),
];
