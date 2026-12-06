/** 交互组件文档分片 10。 */
import { HistogramRebinBasic } from "@/demos/histogram-rebin/basic";
import { IncidentTimelineBasic } from "@/demos/incident-timeline/basic";
import { IsoDataBlocksBasic } from "@/demos/iso-data-blocks/basic";
import { KpiCountUpBasic } from "@/demos/kpi-count-up/basic";
import { LineChartScrubBasic } from "@/demos/line-chart-scrub/basic";
import { NormalizedComparisonBasic } from "@/demos/normalized-comparison/basic";
import { OrderbookDepthBasic } from "@/demos/orderbook-depth/basic";
import { ParallelCoordsBasic } from "@/demos/parallel-coords/basic";
import { PopulationPyramidBasic } from "@/demos/population-pyramid/basic";
import { RadarComparisonBasic } from "@/demos/radar-comparison/basic";
import { RegressionDragBasic } from "@/demos/regression-drag/basic";
import { RegroupBubblesBasic } from "@/demos/regroup-bubbles/basic";
import { RequestWaterfallBasic } from "@/demos/request-waterfall/basic";
import { RidgelineBasic } from "@/demos/ridgeline/basic";
import { SankeyRouteBasic } from "@/demos/sankey-route/basic";
import { ScatterSelectionBasic } from "@/demos/scatter-selection/basic";
import { SlopeChartBasic } from "@/demos/slope-chart/basic";
import { SpeedGaugeBasic } from "@/demos/speed-gauge/basic";
import { StackedAreaIsolateBasic } from "@/demos/stacked-area-isolate/basic";
import { StatsSectionBasic } from "@/demos/stats-section/basic";
import { StorageMeterBasic } from "@/demos/storage-meter/basic";
import { StreamingLogFilterBasic } from "@/demos/streaming-log-filter/basic";
import { SyncedMultiplesBasic } from "@/demos/synced-multiples/basic";
import { TraceSpansBasic } from "@/demos/trace-spans/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_10: ComponentDoc[] = [
  createUxDoc({
    slug: "histogram-rebin",
    pascal: "HistogramRebin",
    title: "Rebinning histogram",
    summary:
      "支持动态分箱的响应时间直方图，切换分箱数量时柱条立即重新分组并高亮标出最密集的耗时区间。",
    hint: "切换 4、8、12 分箱按钮观察数据重新分组",
    category: "charts",
    Demo: HistogramRebinBasic,
  }),
  createUxDoc({
    slug: "incident-timeline",
    pascal: "IncidentTimeline",
    title: "Timeline that zooms into an incident",
    summary:
      "叠加错误率曲线的故障复盘时间轴，可缩放拉伸聚合事件簇并结合底部缩略图预览单条事件详情。",
    hint: "点击放大到故障或聚合气泡，左右键切换事件",
    category: "charts",
    Demo: IncidentTimelineBasic,
  }),
  createUxDoc({
    slug: "iso-data-blocks",
    pascal: "IsoDataBlocks",
    title: "Rising isometric data blocks",
    summary:
      "3D 等轴测数据柱状城市图，切换指标时柱高呈波浪起伏变化，悬停色块聚焦其所在行列并浮现数值。",
    hint: "悬停数据方块查看数值，点击上方标签切换指标",
    category: "charts",
    Demo: IsoDataBlocksBasic,
  }),
  createUxDoc({
    slug: "kpi-count-up",
    pascal: "KpiCountUp",
    title: "Live metric with rolling digits",
    summary:
      "关键指标数字滚轮卡片，仅变化数位独立上下滚动并同步左移趋势折线，切换指标时线形平滑变形。",
    hint: "观察指标实时跳动，点击下方标签切换统计维度",
    category: "charts",
    Demo: KpiCountUpBasic,
  }),
  createUxDoc({
    slug: "line-chart-scrub",
    pascal: "LineChartScrub",
    title: "Stock line that splits as you scrub",
    summary:
      "可擦洗分段股价折线图，指针左侧彩色展示而右侧置灰，跌破基准转红且切换周期时线条平滑变形。",
    hint: "在图表上左右滑动查看历史价格，底部切周期",
    category: "charts",
    Demo: LineChartScrubBasic,
  }),
  createUxDoc({
    slug: "normalized-comparison",
    pascal: "NormalizedComparison",
    title: "Normalized comparison rails",
    summary: "将重量、续航、价格等不同量纲指标排布于独立轨道，一键归一化为百分制得分以便直观对比。",
    hint: "点击右上角归一化按钮切换数值展示模式",
    category: "charts",
    Demo: NormalizedComparisonBasic,
  }),
  createUxDoc({
    slug: "orderbook-depth",
    pascal: "OrderbookDepth",
    title: "Order book depth",
    summary:
      "买卖盘深度阶梯图实时展示各价位挂单规模，移动价格滑块即可追踪查看对应区间的累计委托量。",
    hint: "左右移动下方价格滑块查看累计深度",
    category: "charts",
    Demo: OrderbookDepthBasic,
  }),
  createUxDoc({
    slug: "parallel-coords",
    pascal: "ParallelCoords",
    title: "Brushable parallel coordinates",
    summary: "平行坐标多维图表跨五轴绘制四十二款笔记本曲线，支持在轴上框选区间叠加筛选并高亮图例。",
    hint: "在坐标轴上下拖拽框选，单击坐标轴清除",
    category: "charts",
    Demo: ParallelCoordsBasic,
  }),
  createUxDoc({
    slug: "population-pyramid",
    pascal: "PopulationPyramid",
    title: "Year-by-year population pyramid",
    summary:
      "跨世纪人口金字塔动态演变图，左右对比男女各年龄段占比，可拖动年份条追踪特定队列并悬停看详情。",
    hint: "暂停并拖动年份滑块，悬停柱条查看人数",
    category: "charts",
    Demo: PopulationPyramidBasic,
  }),
  createUxDoc({
    slug: "radar-comparison",
    pascal: "RadarComparison",
    title: "Overlapping skill radar",
    summary:
      "五维能力对比雷达图叠加呈现两位成员的数据轮廓，点击下方图例可切换置前成员并突显其最强能力项。",
    hint: "点击下方图例在两位成员间切换置前对比",
    category: "charts",
    Demo: RadarComparisonBasic,
  }),
  createUxDoc({
    slug: "regression-drag",
    pascal: "RegressionDrag",
    title: "Drag-to-refit regression line",
    summary:
      "可拖拽重拟合回归散点图，拖动数据点时回归线与置信带弹性倾斜并重算公式，开启残差可示偏离程度。",
    hint: "上下拖拽散点看回归线变化，再开启残差",
    category: "charts",
    Demo: RegressionDragBasic,
  }),
  createUxDoc({
    slug: "regroup-bubbles",
    pascal: "RegroupBubbles",
    title: "Regrouping budget bubbles",
    summary:
      "项目预算气泡图将三十六个气泡按预算大小排列，切换分组维度后碰撞重组并汇总各组名称与总预算。",
    hint: "切换顶部分组标签看气泡重组，悬停看详情",
    category: "charts",
    Demo: RegroupBubblesBasic,
  }),
  createUxDoc({
    slug: "request-waterfall",
    pascal: "RequestWaterfall",
    title: "Request timing waterfall",
    summary:
      "网络请求耗时瀑布图将加载拆解为等待、TLS 与传输阶段，点击请求名称可聚焦高亮其传输阶段耗时。",
    hint: "点击任意请求名称高亮对比各阶段耗时",
    category: "charts",
    Demo: RequestWaterfallBasic,
  }),
  createUxDoc({
    slug: "ridgeline",
    pascal: "Ridgeline",
    title: "Year-shifting temperature ridgeline",
    summary:
      "跨年代每日气温山脊图按月叠放曲线并依均温冷暖着色，切换年份后全体曲线右移变暖且支持悬停聚焦。",
    hint: "切换顶部年份对比变化，悬停月份看均温",
    category: "charts",
    Demo: RidgelineBasic,
  }),
  createUxDoc({
    slug: "sankey-route",
    pascal: "SankeyRoute",
    title: "Visit-to-purchase flow",
    summary:
      "访客转化路径桑基图呈现各渠道流经兴趣至购买的分布，点击渠道名称即可单独保留并高亮其转化路径。",
    hint: "点击下方渠道名称单独聚焦该渠道流量",
    category: "charts",
    Demo: SankeyRouteBasic,
  }),
  createUxDoc({
    slug: "scatter-selection",
    pascal: "ScatterSelection",
    title: "Scatter plot picker",
    summary:
      "实验成本与准确率散点选择器支持开启上限开关淡出超支点，点击任意散点即可查看该次实验的详细数据。",
    hint: "开启右上角成本筛选或点击散点查看指标",
    category: "charts",
    Demo: ScatterSelectionBasic,
  }),
  createUxDoc({
    slug: "slope-chart",
    pascal: "SlopeChart",
    title: "Score-or-rank slope chart",
    summary: "对比多部门两年满意度变化的斜率图，支持在分数与排名视图间切换并高亮单条连线。",
    hint: "悬停线条并切换分数或排名",
    category: "charts",
    Demo: SlopeChartBasic,
  }),
  createUxDoc({
    slug: "speed-gauge",
    pascal: "SpeedGauge",
    title: "Jittery-needle speed test",
    summary: "点击开始测速后依次测量延迟、下载与上传速率，仪表指针随实时曲线抖动攀升。",
    hint: "点击中央按钮启动网络测速",
    category: "charts",
    Demo: SpeedGaugeBasic,
  }),
  createUxDoc({
    slug: "stacked-area-isolate",
    pascal: "StackedAreaIsolate",
    title: "Stacked usage areas",
    summary: "展示一周各服务资源占用的堆叠面积图，点击图例项可单独隔离查看对应层级与占比。",
    hint: "点击图例隔离或恢复全部层级",
    category: "charts",
    Demo: StackedAreaIsolateBasic,
  }),
  createUxDoc({
    slug: "stats-section",
    pascal: "StatsSection",
    title: "Stats",
    summary: "细线分隔的三栏核心指标卡片，进入视口时数字如里程表般滚动落定且支持悬停重播。",
    hint: "悬停任意数字触发再次滚动",
    category: "charts",
    Demo: StatsSectionBasic,
  }),
  createUxDoc({
    slug: "storage-meter",
    pascal: "StorageMeter",
    title: "Storage meter",
    summary: "按文件类别切分的存储占用进度条，悬停分段或图例时对应区块放大并滚动切换精确占比。",
    hint: "悬停进度条分段或下方图例",
    category: "charts",
    Demo: StorageMeterBasic,
  }),
  createUxDoc({
    slug: "streaming-log-filter",
    pascal: "StreamingLogFilter",
    title: "Log error filter",
    summary: "按时间顺序实时展示服务日志流，开启仅看错误开关即可瞬间过滤并保留异常日志行。",
    hint: "点击右上角仅看错误开关",
    category: "charts",
    Demo: StreamingLogFilterBasic,
  }),
  createUxDoc({
    slug: "synced-multiples",
    pascal: "SyncedMultiples",
    title: "Synced-cursor small multiples",
    summary:
      "四组共享三十天时间轴的小型多图看板，移动指针触发全局同步竖线与数值比对，支持同期对比。",
    hint: "在图表上移动指针并开启对比",
    category: "charts",
    Demo: SyncedMultiplesBasic,
  }),
  createUxDoc({
    slug: "trace-spans",
    pascal: "TraceSpans",
    title: "Trace span breakdown",
    summary:
      "将单次请求拆解为嵌套调用跨度的链路追踪视图，点击任意横条即可高亮该阶段并显示耗时详情。",
    hint: "点击任意链路跨度条查看耗时",
    category: "charts",
    Demo: TraceSpansBasic,
  }),
];
