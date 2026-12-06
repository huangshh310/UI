/** 交互组件文档分片 11。 */
import { TreemapDrilldownBasic } from "@/demos/treemap-drilldown/basic";
import { UsageMeterBasic } from "@/demos/usage-meter/basic";
import { WaffleChartBasic } from "@/demos/waffle-chart/basic";
import { WaterfallBreakdownBasic } from "@/demos/waterfall-breakdown/basic";
import { WindRoseBasic } from "@/demos/wind-rose/basic";
import { WordCloudBasic } from "@/demos/word-cloud/basic";
import { ApiPlaygroundBasic } from "@/demos/api-playground/basic";
import { AutomationFlowBasic } from "@/demos/automation-flow/basic";
import { AvailabilityBasic } from "@/demos/availability/basic";
import { BezierBasic } from "@/demos/bezier/basic";
import { BlendModeBasic } from "@/demos/blend-mode/basic";
import { BlockPageBuilderBasic } from "@/demos/block-page-builder/basic";
import { ChannelMixerBasic } from "@/demos/channel-mixer/basic";
import { CitationFormatterBasic } from "@/demos/citation-formatter/basic";
import { CodeFoldBasic } from "@/demos/code-fold/basic";
import { ConflictBasic } from "@/demos/conflict/basic";
import { ContrastBasic } from "@/demos/contrast/basic";
import { CornerRadiiBasic } from "@/demos/corner-radii/basic";
import { CsvMappingBasic } from "@/demos/csv-mapping/basic";
import { DiffHunkBasic } from "@/demos/diff-hunk/basic";
import { DocumentNotesBasic } from "@/demos/document-notes/basic";
import { DocumentReplaceBasic } from "@/demos/document-replace/basic";
import { FloorplanBasic } from "@/demos/floorplan/basic";
import { FontPairingBasic } from "@/demos/font-pairing/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_11: ComponentDoc[] = [
  createUxDoc({
    slug: "treemap-drilldown",
    pascal: "TreemapDrilldown",
    title: "Drill-down treemap",
    summary: "按文件夹体积切分面积的矩形树图，点击任意分类区块可下钻查看内部构成并支持返回上一级。",
    hint: "点击媒体区块下钻并点左上返回",
    category: "charts",
    Demo: TreemapDrilldownBasic,
  }),
  createUxDoc({
    slug: "usage-meter",
    pascal: "UsageMeter",
    title: "Usage meter that warns near the limit",
    summary: "实时攀升的套餐用量仪表条，超过八成自动变橙预警并可开启虚线预测展示月底预计超额日期。",
    hint: "开启用量预测并悬停柱条查看",
    category: "charts",
    Demo: UsageMeterBasic,
  }),
  createUxDoc({
    slug: "waffle-chart",
    pascal: "WaffleChart",
    title: "Flipping-cell waffle chart",
    summary:
      "用百格方阵展示出行方式分布的华夫图，切换年龄组时仅变动格子沿对角波浪翻转并支持图例聚焦。",
    hint: "切换年龄组并悬停右侧图例",
    category: "charts",
    Demo: WaffleChartBasic,
  }),
  createUxDoc({
    slug: "waterfall-breakdown",
    pascal: "WaterfallBreakdown",
    title: "Profit waterfall bridge",
    summary:
      "从初始基数经各项收益与成本推导至总额的瀑布图，关闭成本开关后相关柱条淡出并自动重算总计。",
    hint: "点击右上角开关切换成本显示",
    category: "charts",
    Demo: WaterfallBreakdownBasic,
  }),
  createUxDoc({
    slug: "wind-rose",
    pascal: "WindRose",
    title: "Wind rose",
    summary:
      "按方位扇形呈现风向频率的风玫瑰图，点选任意方位查看计数占比或开启仅看强风模式重绘图表。",
    hint: "点选边缘方位或开启强风筛选",
    category: "charts",
    Demo: WindRoseBasic,
  }),
  createUxDoc({
    slug: "word-cloud",
    pascal: "WordCloud",
    title: "Month-reshuffling review word cloud",
    summary:
      "按月份重排的评价词云图，切换月份时保留词条平滑缩放移位，悬停词条或图例可单独隔离该分组。",
    hint: "切换月份并悬停词条或图例",
    category: "charts",
    Demo: WordCloudBasic,
  }),
  createUxDoc({
    slug: "api-playground",
    pascal: "ApiPlayground",
    title: "Try-it API example",
    summary: "接口文档交互调试区，支持切换多种语言代码并发送请求，逐行高亮输出 JSON 响应。",
    hint: "切换左侧代码语言标签，再点击发送请求查看响应",
    category: "editors",
    Demo: ApiPlaygroundBasic,
  }),
  createUxDoc({
    slug: "automation-flow",
    pascal: "AutomationFlow",
    title: "Step-by-step automation flow",
    summary: "可视化自动化分流工作流，点击运行后光点沿连线穿梭驱动 AI 分类与并行通知节点。",
    hint: "点击右上角运行按钮，观察节点按流程依次执行",
    category: "editors",
    Demo: AutomationFlowBasic,
  }),
  createUxDoc({
    slug: "availability",
    pascal: "Availability",
    title: "Weekly availability painter",
    summary: "按周排班的空闲时段网格选择器，支持点选或拖拽涂抹多个时段并实时统计总时长。",
    hint: "点击或拖拽网格涂抹空闲时段，按 Esc 清空",
    category: "editors",
    Demo: AvailabilityBasic,
  }),
  createUxDoc({
    slug: "bezier",
    pascal: "Bezier",
    title: "Bezier easing curve",
    summary: "交互式贝塞尔缓动曲线编辑器，拖动控制点实时更新参数并对比小球与线性速度差异。",
    hint: "拖动控制点或点击预设按钮，按 Esc 重置曲线",
    category: "editors",
    Demo: BezierBasic,
  }),
  createUxDoc({
    slug: "blend-mode",
    pascal: "BlendMode",
    title: "Blend modes",
    summary: "双色圆环重叠区域混合模式对比器，点击按钮即可在六种常见混合模式间循环切换预览。",
    hint: "多次点击下方按钮切换混合模式，Esc 恢复默认",
    category: "editors",
    Demo: BlendModeBasic,
  }),
  createUxDoc({
    slug: "block-page-builder",
    pascal: "BlockPageBuilder",
    title: "Stack-the-blocks page builder",
    summary: "积木式页面搭建器，点击左侧区块类型即可展开至右侧画布并支持上下重排与删除。",
    hint: "点击左侧区块添加到画布，悬停画布区块调整顺序",
    category: "editors",
    Demo: BlockPageBuilderBasic,
  }),
  createUxDoc({
    slug: "channel-mixer",
    pascal: "ChannelMixer",
    title: "Three-channel mixer",
    summary: "人声、配乐与环境音三通道混音器，拖动推子调节音量比例或点击通道名称快速切换静音。",
    hint: "拖动任意通道推子调节音量，或点击通道名静音",
    category: "editors",
    Demo: ChannelMixerBasic,
  }),
  createUxDoc({
    slug: "citation-formatter",
    pascal: "CitationFormatter",
    title: "Citation formatter",
    summary: "根据作者、年份、标题与出版方实时排版文献引用的格式器，支持一键切换 APA 与 MLA。",
    hint: "编辑任意文献信息字段，或点击按钮切换引用格式",
    category: "editors",
    Demo: CitationFormatterBasic,
  }),
  createUxDoc({
    slug: "code-fold",
    pascal: "CodeFold",
    title: "Foldable code blocks",
    summary: "支持按函数逐块折叠与展开的代码编辑器，折叠函数体后左侧行号自动跳过隐藏行保持准确。",
    hint: "点击行号旁的小箭头，折叠或展开对应的函数块",
    category: "editors",
    Demo: CodeFoldBasic,
  }),
  createUxDoc({
    slug: "conflict",
    pascal: "Conflict",
    title: "Schedule conflict fixer",
    summary: "直观标出两场重叠会议的日程冲突修复工具，一键将较晚会议移入空闲时段并支持随时还原。",
    hint: "点击按钮将冲突会议移至空闲时段，再点一次还原",
    category: "editors",
    Demo: ConflictBasic,
  }),
  createUxDoc({
    slug: "contrast",
    pascal: "Contrast",
    title: "Contrast checker",
    summary: "实时计算前景色与背景色对比度的无障碍检测器，输入色值即可预览效果并判断是否达标。",
    hint: "修改文本或背景色 HEX 色值，查看对比度结果",
    category: "editors",
    Demo: ContrastBasic,
  }),
  createUxDoc({
    slug: "corner-radii",
    pascal: "CornerRadii",
    title: "Linked corner radius",
    summary: "同步调节矩形四角圆润度的交互编辑器，拖拽左上角手柄即可让四个圆角联动并实时更新数值。",
    hint: "拖拽左上角手柄或用方向键调节，按 Esc 重置",
    category: "editors",
    Demo: CornerRadiiBasic,
  }),
  createUxDoc({
    slug: "csv-mapping",
    pascal: "CsvMapping",
    title: "CSV field mapper",
    summary:
      "将导入表格列与系统目标字段逐一关联的 CSV 映射器，若两列指向同一字段会即时发出冲突警告。",
    hint: "点击右侧目标字段下拉列表，尝试切换为其他字段",
    category: "editors",
    Demo: CsvMappingBasic,
  }),
  createUxDoc({
    slug: "diff-hunk",
    pascal: "DiffHunk",
    title: "Change hunk review",
    summary: "用于逐块审阅代码变更的 Diff 审阅面板，点击采纳或保留原版即可立刻清理对应增删行。",
    hint: "点击采纳变更或保留原版，查看代码最终保留结果",
    category: "editors",
    Demo: DiffHunkBasic,
  }),
  createUxDoc({
    slug: "document-notes",
    pascal: "DocumentNotes",
    title: "Margin notes",
    summary:
      "为正文每句话挂载专属旁注的批注编辑器，点击句末加号即可原地展开或收起对应便签并留存内容。",
    hint: "点击任意句子末尾的加号标记，展开并输入批注",
    category: "editors",
    Demo: DocumentNotesBasic,
  }),
  createUxDoc({
    slug: "document-replace",
    pascal: "DocumentReplace",
    title: "Find and replace",
    summary: "实时高亮正文中所有匹配词并支持一键全部替换的查找替换面板，大幅简化文本批量修订操作。",
    hint: "输入要查找与替换的词语，然后点击全部替换",
    category: "editors",
    Demo: DocumentReplaceBasic,
  }),
  createUxDoc({
    slug: "floorplan",
    pascal: "Floorplan",
    title: "Studio floor plan",
    summary: "交互式工作室平面户型图，点击不同房间区块时高亮显示边界并同步更新房间名称与面积。",
    hint: "依次点击平面图中的各个房间查看面积信息",
    category: "editors",
    Demo: FloorplanBasic,
  }),
  createUxDoc({
    slug: "font-pairing",
    pascal: "FontPairing",
    title: "Font pairing and type scale",
    summary: "字体搭配与字阶比例调节器，切换方案时预览排版模糊锐化过渡并支持一键复制 CSS 变量。",
    hint: "切换不同字体组合并调整字号缩放比例查看效果",
    category: "editors",
    Demo: FontPairingBasic,
  }),
];
