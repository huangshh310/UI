import type { RevenueChatData } from "@matt-ui/motion";

export const REVENUE_CHAT_SAMPLE_DATA: RevenueChatData = {
  starterPrompts: ["上季度整体营收表现如何？", "按大区拆分营收", "预测 Q4 走势"],
  turns: [
    {
      id: "turn-u1",
      role: "user",
      text: "上季度整体营收表现如何？",
    },
    {
      id: "turn-a1",
      role: "assistant",
      text: "Q3 总营收收口在 $1.24M，环比 Q2 增长 18%，高出季度目标 9%。单客均价随企业版增购稳步上行，月度流失率继续回落，第 35 周在开学季年付续约带动下出现明显跳涨。",
      kpis: [
        { label: "Q3 总营收", value: "$1.24M", change: "+18%", positive: true },
        { label: "单客均价", value: "$412", change: "+6%", positive: true },
        { label: "月度流失率", value: "2.1%", change: "-0.4%", positive: false },
      ],
      caption: "周度营收同比趋势 · 2026 Q3",
      chart: {
        kind: "trend",
        labels: [
          "W27",
          "W28",
          "W29",
          "W30",
          "W31",
          "W32",
          "W33",
          "W34",
          "W35",
          "W36",
          "W37",
          "W38",
          "W39",
        ],
        current: [84, 88, 91, 90, 95, 97, 94, 99, 134, 108, 104, 102, 106],
        previous: [74, 75, 76, 78, 79, 80, 79, 81, 84, 83, 82, 84, 86],
        currentLabel: "2026 Q3",
        previousLabel: "去年同期",
        mark: 8,
      },
      sources: ["账单系统", "客户关系库"],
    },
    {
      id: "turn-u2",
      role: "user",
      text: "按大区拆分营收",
    },
    {
      id: "turn-a2",
      role: "assistant",
      text: "欧洲区依然贡献近一半营收，北美区环比增速最快（较 Q2 增长 31%）；亚太与拉美体量保持稳健。点击任意大区柱体可直接框选并针对该区域的套餐结构追问。",
      caption: "按大区与套餐拆分 · 2026 Q3",
      chart: {
        kind: "split",
        title: "2026 Q3",
        total: "$1.24M",
        delta: "较 Q2 +18%",
        groups: [
          {
            name: "欧洲区",
            tone: "blue",
            parts: [
              { name: "企业版", value: 318_000 },
              { name: "专业版", value: 196_000 },
              { name: "基础版", value: 99_000 },
            ],
          },
          {
            name: "北美区",
            tone: "purple",
            parts: [
              { name: "企业版", value: 224_000 },
              { name: "专业版", value: 136_000 },
              { name: "基础版", value: 61_000 },
            ],
          },
          {
            name: "亚太区",
            tone: "teal",
            parts: [
              { name: "企业版", value: 68_000 },
              { name: "专业版", value: 57_000 },
              { name: "基础版", value: 36_000 },
            ],
          },
          {
            name: "拉美区",
            tone: "amber",
            parts: [
              { name: "企业版", value: 18_000 },
              { name: "专业版", value: 16_000 },
              { name: "基础版", value: 10_000 },
            ],
          },
        ],
      },
      sources: ["账单系统"],
      next: ["预测 Q4 走势", "为什么第 35 周出现跳涨？"],
    },
  ],
};
