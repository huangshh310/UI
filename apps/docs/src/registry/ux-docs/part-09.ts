/** 交互组件文档分片 09。 */
import { SpotlightNewsCardBasic } from "@/demos/spotlight-news-card/basic";
import { StackToFanBasic } from "@/demos/stack-to-fan/basic";
import { StatusPageBasic } from "@/demos/status-page/basic";
import { StoryProgressBasic } from "@/demos/story-progress/basic";
import { SwipeCardStackBasic } from "@/demos/swipe-card-stack/basic";
import { TerminalDemoBasic } from "@/demos/terminal-demo/basic";
import { VideoChaptersBasic } from "@/demos/video-chapters/basic";
import { WaveDotsLoaderBasic } from "@/demos/wave-dots-loader/basic";
import { WeatherWidgetBasic } from "@/demos/weather-widget/basic";
import { ActivityRingsBasic } from "@/demos/activity-rings/basic";
import { BarChartHoverBasic } from "@/demos/bar-chart-hover/basic";
import { BarChartRaceBasic } from "@/demos/bar-chart-race/basic";
import { BloomHexMapBasic } from "@/demos/bloom-hex-map/basic";
import { BoxplotOutliersBasic } from "@/demos/boxplot-outliers/basic";
import { BulletTargetBasic } from "@/demos/bullet-target/basic";
import { CandlestickDetailBasic } from "@/demos/candlestick-detail/basic";
import { ChordDiagramBasic } from "@/demos/chord-diagram/basic";
import { CohortRetentionBasic } from "@/demos/cohort-retention/basic";
import { ContributionHeatmapBasic } from "@/demos/contribution-heatmap/basic";
import { CorrelationMatrixBasic } from "@/demos/correlation-matrix/basic";
import { DonutHoverExpandBasic } from "@/demos/donut-hover-expand/basic";
import { ForecastBandBasic } from "@/demos/forecast-band/basic";
import { FunnelConversionBasic } from "@/demos/funnel-conversion/basic";
import { GrowthBubblesBasic } from "@/demos/growth-bubbles/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_09: ComponentDoc[] = [
  createUxDoc({
    slug: "spotlight-news-card",
    pascal: "SpotlightNewsCard",
    title: "Spotlight-tilt news card",
    summary: "随指针倾斜并汇聚表面高光与边框光晕的新闻卡片，支持一键切换已读状态与微弱圆点。",
    hint: "移动指针并点击标记已读",
    category: "display",
    Demo: SpotlightNewsCardBasic,
  }),
  createUxDoc({
    slug: "stack-to-fan",
    pascal: "StackToFan",
    title: "Photo stack that fans out",
    summary: "悬停轻度扇形展开的拍立得叠片，点击铺开为整齐网格，再点任意照片重新收拢置顶。",
    hint: "悬停并点击照片叠展开收拢",
    category: "display",
    Demo: StackToFanBasic,
  }),
  createUxDoc({
    slug: "status-page",
    pascal: "StatusPage",
    title: "Status page with uptime bars",
    summary: "展示各系统近三十天可用率柱状条的服务状态页，悬停查看每日详情并可展开历史故障。",
    hint: "悬停柱条并点击服务名展开",
    category: "display",
    Demo: StatusPageBasic,
  }),
  createUxDoc({
    slug: "story-progress",
    pascal: "StoryProgress",
    title: "Tap-through stories",
    summary: "顶部进度条自动推进的多页动态故事播放器，支持左右点按切换、长按暂停及立方体翻页。",
    hint: "点按左右切换或长按暂停播放",
    category: "display",
    Demo: StoryProgressBasic,
  }),
  createUxDoc({
    slug: "swipe-card-stack",
    pascal: "SwipeCardStack",
    title: "Swipeable card stack",
    summary: "支持左右拖拽并伴随倾斜与状态印章的卡片堆叠，划出即可切换下一张并支持一键撤销。",
    hint: "左右拖拽划出卡片或点撤销",
    category: "display",
    Demo: SwipeCardStackBasic,
  }),
  createUxDoc({
    slug: "terminal-demo",
    pascal: "TerminalDemo",
    title: "Self-typing terminal demo",
    summary: "模拟逐字敲击安装与启动命令的终端演示窗，步骤完成后生成可点击弹出微预览的本地地址。",
    hint: "等待执行完毕后点击本地地址",
    category: "display",
    Demo: TerminalDemoBasic,
  }),
  createUxDoc({
    slug: "video-chapters",
    pascal: "VideoChapters",
    title: "Video chapter rail",
    summary:
      "将视频按时间章节拆分的轨道播放器，点击下方任意章节即可同步跳转预览画面与播放进度时间。",
    hint: "依次点击下方视频章节跳转",
    category: "display",
    Demo: VideoChaptersBasic,
  }),
  createUxDoc({
    slug: "wave-dots-loader",
    pascal: "WaveDotsLoader",
    title: "Voice-reactive dot loader",
    summary: "按住麦克风时五个圆点随人声响度上下拉伸，松手化为波浪思考加载态并逐字输出转写结果。",
    hint: "按住麦克风按钮说话后再松开",
    category: "display",
    Demo: WaveDotsLoaderBasic,
  }),
  createUxDoc({
    slug: "weather-widget",
    pascal: "WeatherWidget",
    title: "Weather sky you scrub through",
    summary:
      "可按小时左右拖拽的时间天气卡片，拖动时天空在晨昏昼夜间流转且日月轨迹、云雨和气温联动变化。",
    hint: "左右拖动时间条或点选整点",
    category: "display",
    Demo: WeatherWidgetBasic,
  }),
  createUxDoc({
    slug: "activity-rings",
    pascal: "ActivityRings",
    title: "Activity rings that lap",
    summary: "三层活动圆环依次向内填充并支持超额套圈，切换星期时数值与环长联动平滑过渡。",
    hint: "切换底部星期按钮，或悬停右侧条目高亮对应圆环",
    category: "charts",
    Demo: ActivityRingsBasic,
  }),
  createUxDoc({
    slug: "bar-chart-hover",
    pascal: "BarChartHover",
    title: "Bar chart that changes shape",
    summary: "支持周月年维度平滑变形过渡的柱状图，悬停或点击柱体时高亮单柱并更新汇总数值。",
    hint: "滑动鼠标高亮柱体，或切换右上角时间维度",
    category: "charts",
    Demo: BarChartHoverBasic,
  }),
  createUxDoc({
    slug: "bar-chart-race",
    pascal: "BarChartRace",
    title: "Rank-swapping bar race",
    summary: "自动竞速并实时换位排名的动态条形图，支持暂停并拖动底部年份进度条回看任意年份。",
    hint: "暂停动画后，左右拖动底部年份条查看各年排名",
    category: "charts",
    Demo: BarChartRaceBasic,
  }),
  createUxDoc({
    slug: "bloom-hex-map",
    pascal: "BloomHexMap",
    title: "Northbound cherry-blossom hex map",
    summary: "六边形网格地图随时间轴推进自南向北绽放樱花，悬停任意区域可查看花期与绽放阶段。",
    hint: "拖动底部日期条推进花期，再悬停区块查看详情",
    category: "charts",
    Demo: BloomHexMapBasic,
  }),
  createUxDoc({
    slug: "boxplot-outliers",
    pascal: "BoxplotOutliers",
    title: "Box plot outliers",
    summary: "展示响应耗时分布的箱线图组件，点击右侧异常离群红点即可弹出并查看对应请求详情。",
    hint: "点击图表中右侧的红色异常离群点查看请求详情",
    category: "charts",
    Demo: BoxplotOutliersBasic,
  }),
  createUxDoc({
    slug: "bullet-target",
    pascal: "BulletTarget",
    title: "Bullet chart target",
    summary: "在同一刻度条上对比实际业绩与目标线的子弹图，拖动目标滑块即可重算差额与达成率。",
    hint: "左右拖动目标滑块，实时查看达成率与差额变化",
    category: "charts",
    Demo: BulletTargetBasic,
  }),
  createUxDoc({
    slug: "candlestick-detail",
    pascal: "CandlestickDetail",
    title: "Daily candlesticks",
    summary: "展示五个交易日开盘、最高、最低与收盘价的 K 线图，点击单根柱体即可查看当日明细。",
    hint: "逐一点击图表中的 K 线柱体，查看当日四项价格",
    category: "charts",
    Demo: CandlestickDetailBasic,
  }),
  createUxDoc({
    slug: "chord-diagram",
    pascal: "ChordDiagram",
    title: "Month-switching chord diagram",
    summary: "展示团队间消息流向的弦图，切换月份时圆弧与丝带连续伸缩，悬停单组只留关联连线。",
    hint: "悬停外圈弧段或丝带查看流量，再切换上方月份",
    category: "charts",
    Demo: ChordDiagramBasic,
  }),
  createUxDoc({
    slug: "cohort-retention",
    pascal: "CohortRetention",
    title: "Weekly retention cohorts",
    summary: "以深浅色阶直观呈现各周注册用户留存率的同期群表，点击任意单元格高亮当期留存数据。",
    hint: "点击任意留存率单元格高亮，再次点击取消选中",
    category: "charts",
    Demo: CohortRetentionBasic,
  }),
  createUxDoc({
    slug: "contribution-heatmap",
    pascal: "ContributionHeatmap",
    title: "Weekly contribution grid",
    summary: "按周排布的八十四天贡献度热力图，拖动下方日期滑块即可定位高亮当天格并展示具体提交数。",
    hint: "左右拖动下方日期滑块，查看每天的贡献度详情",
    category: "charts",
    Demo: ContributionHeatmapBasic,
  }),
  createUxDoc({
    slug: "correlation-matrix",
    pascal: "CorrelationMatrix",
    title: "Correlation matrix",
    summary: "以色彩深浅反映四组变量相关强度的矩阵热图，点击任意格即可查看对应变量组合与相关系数。",
    hint: "点击矩阵中的任意单元格，查看对应组合与系数",
    category: "charts",
    Demo: CorrelationMatrixBasic,
  }),
  createUxDoc({
    slug: "donut-hover-expand",
    pascal: "DonutHoverExpand",
    title: "Donut that re-splits",
    summary: "悬停环形图扇区可外移加粗并展示占比详情，点击扇区或图例可动态剔除并重组。",
    hint: "悬停扇区或图例查看详情，点击可隐藏分类",
    category: "charts",
    Demo: DonutHoverExpandBasic,
  }),
  createUxDoc({
    slug: "forecast-band",
    pascal: "ForecastBand",
    title: "Forecast confidence band",
    summary: "在实测折线之外延伸出预测置信区间带，切换不同置信度时区间带宽与上下界同步平滑变化。",
    hint: "切换 80% 与 95% 置信区间按钮对比范围",
    category: "charts",
    Demo: ForecastBandBasic,
  }),
  createUxDoc({
    slug: "funnel-conversion",
    pascal: "FunnelConversion",
    title: "Conversion funnel",
    summary: "展示从访问到购买各环节流失比例的转化漏斗图，点击任意阶段可钻取查看主要流失原因。",
    hint: "点击任意漏斗阶段查看详细流失原因，再点返回",
    category: "charts",
    Demo: FunnelConversionBasic,
  }),
  createUxDoc({
    slug: "growth-bubbles",
    pascal: "GrowthBubbles",
    title: "Quarter-by-quarter app growth bubbles",
    summary: "跨季度应用增长气泡图，横向拖动图表背景可穿梭各季度变化，点击气泡还可留下历史轨迹线。",
    hint: "左右拖拽图表背景切换季度，点击气泡看轨迹",
    category: "charts",
    Demo: GrowthBubblesBasic,
  }),
];
