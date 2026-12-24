import type { AiAnswerData, AiAnswerSource } from "@matt-ui/motion";

export const OFFSITE_SOURCES: readonly AiAnswerSource[] = [
  {
    id: "src-doc",
    site: "团队文档",
    title: "秋季研讨会选址短名单与预算表",
    url: "https://docs.workspace.example/offsite/shortlist",
    snippet: "12 人三天两晚预算上限 ¥28,000，优先考虑步行可达、上午安静且带独立会议空间的片区。",
    kind: "doc",
  },
  {
    id: "src-chat",
    site: "协作频道",
    title: "#团队研讨会 —— 档期投票与到场统计",
    url: "https://chat.workspace.example/channels/offsite",
    snippet: "10 月 16 至 18 日全员可出席，华北分部两名成员将于首日中午前抵达，建议午后开启共创。",
    kind: "chat",
  },
  {
    id: "src-wiki",
    site: "城市百科",
    title: "满觉陇与虎跑片区 —— 西湖西线人文街区",
    url: "https://wiki.city.example/hangzhou/manjuelong",
    snippet:
      "地处西湖西南部山谷，桂花季气候宜人，清晨游人稀少，步行 15 分钟可达虎跑公园与茶山步道。",
    kind: "wiki",
  },
  {
    id: "src-stay",
    site: "民宿名录",
    title: "青石庭院连栋独院（可住 14 人）",
    url: "https://stays.catalog.example/hz/qingshi-courtyard",
    snippet: "两栋相邻独院共 12 间套房，含 40㎡ 茶室会议厅，三晚包院总价 ¥18,600，较酒店低约 22%。",
    kind: "stay",
  },
  {
    id: "src-transit",
    site: "交通时刻",
    title: "京沪高铁抵杭东站上午班次汇总",
    url: "https://rail.transit.example/schedule/hz-east",
    snippet: "北京南与上海虹桥早班直达列车均于 10:40 前抵达杭州东站，打车至满觉陇约 35 分钟。",
    kind: "transit",
  },
  {
    id: "src-venue",
    site: "会务场地",
    title: "桂语山房共享白板与投影设备清单",
    url: "https://venues.events.example/hz/guiyu-hall",
    snippet: "提供 86 寸交互屏、双面移动白板与千兆光纤专线，10 月中旬仅余一个周末档期开放预订。",
    kind: "venue",
  },
];

export const HANGZHOU_OFFSITE_ANSWER: AiAnswerData = {
  question: "团队秋季研讨会选在杭州哪片区域更合适？",
  sources: OFFSITE_SOURCES,
  durationText: "3.4 秒内生成",
  answer: [
    "**满觉陇与虎跑片区**最契合本次 12 人秋季研讨会：步行尺度舒适、清晨安静，且整体开销落在既定预算内 [1,3]。",
    "",
    "- **时间安排**：10 月 16 至 18 日全员档期吻合，外地成员首日中午前可全部汇合 [2]。",
    "- **住宿方案**：两栋相邻独院三晚合计 ¥18,600，比周边同档位酒店节省约 22%，并自带独立会议茶室 [4,6]。",
    "- **交通衔接**：早班高铁均在 10:40 前抵达杭州东站，午饭后即可直接进入首场议程 [5]。",
    "",
    "建议本周内锁定庭院档期——10 月中旬目前仅余最后一个完整周末可约 [4,6]。",
  ].join("\n"),
  followUps: ["对比独院民宿与精品酒店的会议设施差异", "起草一份三天两晚的研讨会议程草案"],
};

export const FOLLOW_UP_ANSWERS: Record<string, AiAnswerData> = {
  对比独院民宿与精品酒店的会议设施差异: {
    question: "对比独院民宿与精品酒店的会议设施差异",
    sources: OFFSITE_SOURCES,
    durationText: "2.8 秒内生成",
    answer: [
      "在 12 人分组讨论场景下，**连栋独院民宿**在私密性与总价上更有优势，而精品酒店胜在标准影音运维 [1,4]。",
      "",
      "- **显示与书写**：青石庭院搭配桂语山房可提供 86 寸交互屏与双面移动白板，足以覆盖架构评审与白板共创 [6]。",
      "- **费用对比**：独院包场含茶室会议厅共计 ¥18,600，同片区酒店另计半日会场费后约高出 22% [4]。",
      "",
      "若议程以高密度小组讨论为主，优先选择独院方案；若需要多机位录播，则补充租赁便携音响即可 [1,6]。",
    ].join("\n"),
    followUps: ["起草一份三天两晚的研讨会议程草案", "团队秋季研讨会选在杭州哪片区域更合适？"],
  },
  起草一份三天两晚的研讨会议程草案: {
    question: "起草一份三天两晚的研讨会议程草案",
    sources: OFFSITE_SOURCES,
    durationText: "3.1 秒内生成",
    answer: [
      "结合首日高铁抵达时刻与茶山步行节奏，建议采用**半天对齐 + 全天共创 + 半天收口**的三日结构 [2,5]。",
      "",
      "- **第 1 日下午**：13:30 破冰并复盘季度核心指标，16:00 分组梳理年度关键瓶颈 [2,5]。",
      "- **第 2 日全天**：上午在独院茶室进行核心路线图共创，午后沿茶山步道徒步交流并输出原型清单 [3,6]。",
      "- **第 3 日上午**：确认责任人、里程碑与行动项，午饭后统一乘车前往杭州东站返程 [1,5]。",
      "",
      "整套议程已避开早间通勤高峰，并在第二天保留了室外步行讨论时段 [3]。",
    ].join("\n"),
    followUps: ["对比独院民宿与精品酒店的会议设施差异", "团队秋季研讨会选在杭州哪片区域更合适？"],
  },
};
