import type { KpiBoardDataset, KpiBoardOption, KpiBoardPoint } from "@matt-ui/motion";

export const KPI_BOARD_RANGES: readonly KpiBoardOption[] = [
  { id: "90d", label: "过去 90 天" },
  { id: "30d", label: "过去 30 天" },
  { id: "7d", label: "过去 7 天" },
];

export const KPI_BOARD_SEGMENTS: readonly KpiBoardOption[] = [
  { id: "all", label: "全部项目" },
  { id: "pro", label: "专业版" },
  { id: "team", label: "团队版" },
];

const buildCurve = (
  labels: readonly string[],
  base: number,
  slope: number,
  amp: number,
  seed: number,
): KpiBoardPoint[] =>
  labels.map((label, idx) => {
    const wave =
      Math.sin(idx * 0.72 + seed) * amp + Math.cos(idx * 1.45 + seed * 0.6) * (amp * 0.55);
    return {
      label,
      value: Math.max(1, Math.round(base + idx * slope + wave)),
    };
  });

const LABELS_90D = [
  "7月16日",
  "7月19日",
  "7月22日",
  "7月25日",
  "7月28日",
  "7月31日",
  "8月3日",
  "8月6日",
  "8月9日",
  "8月12日",
  "8月15日",
  "8月18日",
  "8月21日",
  "8月24日",
  "8月27日",
  "8月29日",
  "9月1日",
  "9月4日",
  "9月7日",
  "9月10日",
  "9月13日",
  "9月16日",
  "9月19日",
  "9月22日",
  "9月25日",
  "9月28日",
  "10月1日",
  "10月4日",
  "10月8日",
  "今天",
] as const;

const LABELS_30D = [
  "9月13日",
  "9月15日",
  "9月17日",
  "9月19日",
  "9月21日",
  "9月23日",
  "9月25日",
  "9月27日",
  "9月28日",
  "9月30日",
  "10月2日",
  "10月4日",
  "10月6日",
  "10月8日",
  "10月10日",
  "今天",
] as const;

const LABELS_7D = [
  "10月5日",
  "10月6日",
  "10月7日",
  "10月8日",
  "10月9日",
  "10月10日",
  "今天",
] as const;

export const KPI_BOARD_SAMPLE_DATA: KpiBoardDataset = {
  "90d": {
    stats: [
      {
        id: "revenue",
        label: "总营收",
        format: "money",
        previous: 15160,
        points: buildCurve(LABELS_90D, 460, 10, 75, 1.1),
      },
      {
        id: "emails",
        label: "触达邮件数",
        format: "number",
        previous: 138500,
        points: buildCurve(LABELS_90D, 4900, 38, 720, 2.4),
      },
      {
        id: "refunds",
        label: "退款笔数",
        format: "number",
        lowerIsBetter: true,
        previous: 432,
        points: buildCurve(LABELS_90D, 11, -0.12, 3.2, 0.7),
      },
    ],
    overview: {
      label: "销售概览",
      format: "money",
      segments: {
        all: {
          current: buildCurve(LABELS_90D, 360, 12, 48, 0.4),
          previous: buildCurve(LABELS_90D, 290, 4.5, 28, 1.8),
        },
        pro: {
          current: buildCurve(LABELS_90D, 230, 8.2, 34, 1.5),
          previous: buildCurve(LABELS_90D, 185, 2.8, 22, 2.7),
        },
        team: {
          current: buildCurve(LABELS_90D, 130, 3.8, 20, 3.1),
          previous: buildCurve(LABELS_90D, 105, 1.7, 14, 0.9),
        },
      },
    },
    focus: {
      title: "专业版授权",
      subtitle: "买断制",
      metricLabel: "已售授权",
      unit: "份授权",
      previous: 2397,
      points: buildCurve(LABELS_90D, 64, 1.8, 12, 1.9),
    },
  },
  "30d": {
    stats: [
      {
        id: "revenue",
        label: "总营收",
        format: "money",
        previous: 5030,
        points: buildCurve(LABELS_30D, 310, 8.5, 42, 0.8),
      },
      {
        id: "emails",
        label: "触达邮件数",
        format: "number",
        previous: 46200,
        points: buildCurve(LABELS_30D, 2900, 35, 360, 2.1),
      },
      {
        id: "refunds",
        label: "退款笔数",
        format: "number",
        lowerIsBetter: true,
        previous: 144,
        points: buildCurve(LABELS_30D, 8, -0.15, 2.4, 1.3),
      },
    ],
    overview: {
      label: "销售概览",
      format: "money",
      segments: {
        all: {
          current: buildCurve(LABELS_30D, 255, 9, 32, 0.5),
          previous: buildCurve(LABELS_30D, 196, 3.5, 18, 2.2),
        },
        pro: {
          current: buildCurve(LABELS_30D, 165, 6.2, 24, 1.6),
          previous: buildCurve(LABELS_30D, 126, 2.4, 14, 2.9),
        },
        team: {
          current: buildCurve(LABELS_30D, 90, 2.8, 14, 2.8),
          previous: buildCurve(LABELS_30D, 70, 1.1, 10, 1.2),
        },
      },
    },
    focus: {
      title: "专业版授权",
      subtitle: "买断制",
      metricLabel: "已售授权",
      unit: "份授权",
      previous: 786,
      points: buildCurve(LABELS_30D, 45, 1.4, 8, 1.4),
    },
  },
  "7d": {
    stats: [
      {
        id: "revenue",
        label: "总营收",
        format: "money",
        previous: 1150,
        points: buildCurve(LABELS_7D, 178, 6.5, 18, 0.5),
      },
      {
        id: "emails",
        label: "触达邮件数",
        format: "number",
        previous: 10780,
        points: buildCurve(LABELS_7D, 1680, 32, 140, 1.8),
      },
      {
        id: "refunds",
        label: "退款笔数",
        format: "number",
        lowerIsBetter: true,
        previous: 76,
        points: buildCurve(LABELS_7D, 9, -0.35, 1.5, 0.9),
      },
    ],
    overview: {
      label: "销售概览",
      format: "money",
      segments: {
        all: {
          current: buildCurve(LABELS_7D, 154, 9, 14, 0.6),
          previous: buildCurve(LABELS_7D, 114, 3, 10, 2.0),
        },
        pro: {
          current: buildCurve(LABELS_7D, 102, 6, 10, 1.4),
          previous: buildCurve(LABELS_7D, 74, 2, 8, 2.6),
        },
        team: {
          current: buildCurve(LABELS_7D, 52, 3, 7, 2.5),
          previous: buildCurve(LABELS_7D, 40, 1, 5, 1.1),
        },
      },
    },
    focus: {
      title: "专业版授权",
      subtitle: "买断制",
      metricLabel: "已售授权",
      unit: "份授权",
      previous: 174,
      points: buildCurve(LABELS_7D, 25, 1.1, 4, 1.2),
    },
  },
};
