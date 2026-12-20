/**
 * AiChatThread 示例数据。正式组件不内置任何对话、追问或预制回复，这里的数据只服务于展示站示例。
 */
import type { AiChatMessage } from "@matt-ui/ui";

export const KYOTO_MESSAGES: AiChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "周末想去京都看红叶，两天一晚怎么安排比较松弛、不赶路？",
    timestamp: "09:41",
  },
  {
    id: "m2",
    role: "assistant",
    timestamp: "09:41",
    thinking: {
      duration: "3 秒",
      defaultOpen: false,
      steps: [
        {
          title: "按东西片区分天，减少跨城换乘",
          detail: "把东山与岚山拆开安排，每天只保留 2–3 个核心庭园，避免往返耗在交通上。",
        },
        {
          title: "错峰避开热门寺院人流",
          detail: "上午 8 点前进入岚山竹林与天龙寺，傍晚留给南禅寺与永观堂灯光夜枫。",
        },
      ],
    },
    webSearch: {
      query: "京都红叶 11 月末错峰步行路线",
      resultsCount: 3,
      duration: "1.2s",
    },
    content:
      "两天一晚最舒服的节奏是**「一天东山、一天岚山」**，把交通收敛在步行与短途电车里，中间留出喝咖啡和发呆的空档。\n\n周六午后落脚东山一带，顺着南禅寺水路阁一路散步到永观堂看夜枫；周日早起去岚山趁人少逛完天龙寺曹源池，午后在桂川河岸慢慢喝杯茶再返程。",
    table: {
      headers: ["时段", "推荐片区", "松弛建议"],
      rows: [
        ["周六 14:00", "南禅寺 · 水路阁", "免费庭园开阔，适合刚抵达时慢慢找状态"],
        ["周六 17:30", "永观堂夜枫", "提前 20 分钟排队入场，池水倒影最出片"],
        ["周日 08:00", "岚山 · 天龙寺", "避开十点后旅游团，逛完顺路去河岸咖啡馆"],
      ],
    },
    attachment: {
      title: "京都秋日两天慢游手账",
      subtitle: "含 6 处步行串联点位、避峰时段与备用雨天方案",
      meta: "已整理",
    },
    citations: [
      {
        monogram: "京",
        label: "京都观光协会",
        snippet: "11 月下旬至 12 月初为东山与岚山红叶见顷期，建议 08:30 前入园以避开客流高峰。",
      },
      {
        monogram: "岚",
        label: "岚山红叶实况",
        snippet: "天龙寺曹源池庭园 08:30 开放，清晨逆光柔和，红叶与岚山远景层次清晰。",
      },
      {
        monogram: "东",
        label: "东山慢行指南",
        snippet: "南禅寺步行至永观堂约 8 分钟，沿途白川疏水与町家茶屋密集，适合傍晚散步。",
      },
    ],
    variants: [
      "两天一晚最舒服的节奏是**「一天东山、一天岚山」**，把交通收敛在步行与短途电车里，中间留出喝咖啡和发呆的空档。\n\n周六午后落脚东山一带，顺着南禅寺水路阁一路散步到永观堂看夜枫；周日早起去岚山趁人少逛完天龙寺曹源池，午后在桂川河岸慢慢喝杯茶再返程。",
      "如果你更偏爱人少安静的氛围，可以把岚山换成**大原三千院 + 哲学之道**。\n\n周六上午直接进山看苔藓落叶与庭园静景，下午回市区沿哲学之道慢走到银阁寺周边吃晚餐，全程几乎没有拥挤感。",
    ],
  },
];

export const KYOTO_FOLLOWUPS = [
  "推荐两家沿途午餐和咖啡馆",
  "如果下雨怎么调整路线？",
  "整理成手机备忘录清单",
];

export const KYOTO_FOLLOWUP_REPLIES: Record<string, string> = {
  推荐两家沿途午餐和咖啡馆:
    "东山段推荐南禅寺旁的 **奥丹汤豆腐**（庭园座位很安静），下午散步歇脚可以去 **Blue Bottle 京都店** 喝手冲；岚山段逛完天龙寺后，直接步行到河岸的 **% Arabica 岚山店** 或 **eX cafe** 吃炭烤团子，都不需要特意绕路。",
  "如果下雨怎么调整路线？":
    "雨天看苔藓和湿润红叶反而更有层次，建议把户外河岸换成**有檐廊可坐赏的庭园**：周六在南禅寺方丈庭园听雨，周日改去**诗仙堂与圆光寺**，坐在榻榻米屋檐下看落叶，穿防水鞋再带一把透明伞即可。",
  整理成手机备忘录清单:
    "已按时间顺序精简成便携备忘录：\n\n• 周六 14:00 南禅寺水路阁 → 16:00 附近咖啡馆歇脚 → 17:30 永观堂夜枫\n• 周日 08:00 岚山竹林 → 08:30 天龙寺曹源池 → 11:30 桂川河岸午餐返程\n• 随身提示：早晚温差约 8℃，带轻薄围巾和少量现金买寺院门票。",
};

export const STREAMING_MESSAGES = (stopped: boolean): AiChatMessage[] => [
  {
    id: "c1",
    role: "user",
    content: "通勤坐地铁噪音很大，2000 元以内头戴降噪耳机怎么选更舒服？",
  },
  {
    id: "c2",
    role: "assistant",
    streaming: !stopped,
    content: stopped
      ? "已暂停生成。如果优先佩戴舒适度，**Bose QC** 夹头感最轻；若更在意地铁低频降噪与续航，**Sony WH-1000XM4** 仍是这个价位最稳妥的选择。"
      : "如果每天通勤超过一小时，**佩戴舒适度**往往比极限降噪参数更重要。这个价位里可以先看两款：一款耳罩更软、不压眼镜腿，另一款在地铁轰鸣频段的降噪更彻底…",
  },
];

export const STREAMING_FOLLOWUPS = ["对比两款重量和续航", "哪款更适合戴眼镜？"];

export interface SupportTurnPayload {
  turn_id: string;
  sender: "customer" | "agent";
  text: string;
  sent_at: string;
  sources?: { code: string; name: string; excerpt: string }[];
}

export const RAW_CONVERSATION_RESPONSE: SupportTurnPayload[] = [
  {
    turn_id: "t-1",
    sender: "customer",
    text: "How do I switch our workspace billing cycle from monthly to annual?",
    sent_at: "10:12",
  },
  {
    turn_id: "t-2",
    sender: "agent",
    text: "Open **Settings → Billing → Plan** and select **Switch to annual**. Unused days in your current cycle are automatically prorated as invoice credit.",
    sent_at: "10:12",
    sources: [
      {
        code: "B",
        name: "Billing FAQ",
        excerpt: "Annual upgrades prorate the remaining monthly balance automatically.",
      },
    ],
  },
];

export const adaptConversation = (rows: SupportTurnPayload[]): AiChatMessage[] =>
  rows.map((row) => ({
    id: row.turn_id,
    role: row.sender === "customer" ? "user" : "assistant",
    content: row.text,
    timestamp: row.sent_at,
    citations: row.sources?.map((s) => ({
      monogram: s.code,
      label: s.name,
      snippet: s.excerpt,
    })),
  }));
