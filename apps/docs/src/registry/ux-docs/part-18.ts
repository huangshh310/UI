/** 交互组件文档分片 18。 */
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_18: ComponentDoc[] = [
  createUxDoc({
    slug: "platform-download",
    pascal: "PlatformDownload",
    title: "Platform-aware download section",
    summary:
      "自动识别系统平台的应用下载区块，切换平台标签时按钮图文翻转更新，点击下载后依次点亮安装步骤。",
    hint: "切换顶部平台标签，然后点击下载按钮",
    category: "commerce",
  }),
  createUxDoc({
    slug: "pricing-three-tier",
    pascal: "PricingThreeTier",
    title: "Plan switch",
    summary:
      "月付年付单卡切换器，切至年付时开关滑块平滑移动，价格数字如里程表般滚动并弹出优惠月份徽章。",
    hint: "在月付与年付之间切换查看价格数字滚动",
    category: "commerce",
  }),
  createUxDoc({
    slug: "pricing-toggle",
    pascal: "PricingToggle",
    title: "Monthly–yearly pricing toggle",
    summary:
      "多方案月年定价切换面板，切换周期时仅变动数字向下滚动更新，选定方案后高亮边框与文案同步切换。",
    hint: "切换顶部周期并点击或用方向键挑选方案",
    category: "commerce",
  }),
  createUxDoc({
    slug: "product-add-to-cart",
    pascal: "ProductAddToCart",
    title: "Add-to-cart product card",
    summary:
      "商品加购卡片在切换配色时瓶身自上而下重新填色，点击加购后小瓶沿弧线飞入右上角晃动的购物车。",
    hint: "切换下方色板后再多次点击加入购物车",
    category: "commerce",
  }),
  createUxDoc({
    slug: "product-card",
    pascal: "ProductCard",
    title: "Product card",
    summary:
      "电商商品卡片支持点击色块微弹切换水杯配色，心形收藏按钮弹性填充并在点击加购后瞬时化为对勾。",
    hint: "试试切换配色圆点、点亮爱心与加入购物车",
    category: "commerce",
  }),
  createUxDoc({
    slug: "product-hotspots",
    pascal: "ProductHotspots",
    title: "Leader-lined product hotspots",
    summary:
      "耳机产品热点导览图在悬停脉冲圆点时绘出虚线连接说明卡并高亮对应部件，同时支持切换多种机身配色。",
    hint: "悬停耳机上的脉冲热点并试试下方配色点",
    category: "commerce",
  }),
  createUxDoc({
    slug: "promo-code-summary",
    pascal: "PromoCodeSummary",
    title: "Order summary that recalculates with a promo code",
    summary:
      "结账订单优惠码结算框支持输错晃动报错，应用有效码后折叠为标签并划掉原价实时重算省钱总额。",
    hint: "点击优惠码入口并输入 WELCOME10 体验",
    category: "commerce",
  }),
  createUxDoc({
    slug: "rating-breakdown",
    pascal: "RatingBreakdown",
    title: "Review filter by star bars",
    summary:
      "商品评分分布与筛选区块以小数精度填充星级，点击任意星级条柱可过滤对应评价并支持单条点赞计数。",
    hint: "点击星级条柱筛选评价，也可点击有用按钮",
    category: "commerce",
  }),
  createUxDoc({
    slug: "receipt-fold",
    pascal: "ReceiptFold",
    title: "Folding receipt",
    summary:
      "可折叠电子收据默认收起仅露出实付总额，点击明细后纸张向下展开显示消费清单与税费并支持收拢。",
    hint: "点击明细按钮展开或重新折叠电子收据",
    category: "commerce",
  }),
  createUxDoc({
    slug: "review-summary",
    pascal: "ReviewSummary",
    title: "Rating summary",
    summary:
      "评价评分概览与分布条在入场时从零计数并按半星填充，悬停某星级条柱可高亮该行并显示具体评价人数。",
    hint: "将光标悬停在各星级条柱上查看对应人数",
    category: "commerce",
  }),
  createUxDoc({
    slug: "saas-hero",
    pascal: "SaasHero",
    title: "SaaS hero",
    summary:
      "产品首屏主视觉区块包含新品徽章、逐词浮现的渐变高亮主标题、副标题以及悬停时箭头前推的双按钮。",
    hint: "观看标题入场动效并悬停体验按钮箭头反馈",
    category: "commerce",
  }),
  createUxDoc({
    slug: "seat-price-calculator",
    pascal: "SeatPriceCalculator",
    title: "Seat-based price calculator",
    summary:
      "按席位计价的计算器在拖动人数条时随档位自动升级方案并降低单价，支持数字滚动与年付优惠切换。",
    hint: "左右拖动团队人数条，并试试切换年付",
    category: "commerce",
  }),
  createUxDoc({
    slug: "stamp-card",
    pascal: "StampCard",
    title: "Stamp-collecting coffee card",
    summary: "十格咖啡集点卡，每次点击模拟印章落下盖印，集满十枚后卡片翻转揭晓免单奖励。",
    hint: "多次点击盖章直到集满十格",
    category: "commerce",
  }),
  createUxDoc({
    slug: "sticky-buy-sheet",
    pascal: "StickyBuySheet",
    title: "Sticky buy bar with option sheet",
    summary: "下滑离开原购买区后底部浮现吸顶购买栏，点击购买向上延展选码面板并在加购后折叠。",
    hint: "向下滚动呼出吸顶栏并选尺码",
    category: "commerce",
  }),
  createUxDoc({
    slug: "testimonial-cards",
    pascal: "TestimonialCards",
    title: "Testimonial stack",
    summary: "前后台错落叠放的客户评价卡片堆，每隔数秒或手动横划飞出顶卡，下一张顺势弹入并亮星。",
    hint: "左右拖拽顶层评价卡或用按键",
    category: "commerce",
  }),
  createUxDoc({
    slug: "testimonial-carousel",
    pascal: "TestimonialCarousel",
    title: "Face-picker testimonial carousel",
    summary: "带头像进度环的评价轮播器，当前发言人头像放大并随倒计时推进，支持拖拽或点头像跳转。",
    hint: "点击下方头像或左右拖拽评价",
    category: "commerce",
  }),
  createUxDoc({
    slug: "testimonial-columns",
    pascal: "TestimonialColumns",
    title: "Two-column testimonial wall",
    summary: "上下边缘柔和渐隐的双列反向滚动评价墙，悬停任意一列可单独暂停并轻微抬起目标卡片。",
    hint: "将指针悬停在流动的评价卡上",
    category: "commerce",
  }),
  createUxDoc({
    slug: "trust-badges",
    pascal: "TrustBadges",
    title: "Tap-to-verify security badges",
    summary:
      "带周期性高光掠过的安全合规认证徽章列，点击翻转查看发证方与有效期并可触发实时核验盖章。",
    hint: "点击徽章翻转背面后点击核验",
    category: "commerce",
  }),
  createUxDoc({
    slug: "waitlist-position",
    pascal: "WaitlistPosition",
    title: "Waitlist position that moves up with referrals",
    summary:
      "填写邮箱加入内测候补后卡片翻转公布当前排位，每成功邀请一位好友即可前移一百名并滑移圆点。",
    hint: "输入邮箱加入后再邀请好友",
    category: "commerce",
  }),
  createUxDoc({
    slug: "approval-signoff",
    pascal: "ApprovalSignoff",
    title: "Approval sign-off line",
    summary: "按起草、复核与批准顺序依次盖章确认的三步审批签名条，完成后支持重置重演流程。",
    hint: "按顺序点击审批按钮完成三步盖章确认",
    category: "blocks",
  }),
  createUxDoc({
    slug: "breathing-coach",
    pascal: "BreathingCoach",
    title: "Breathing pacer",
    summary: "通过圆环缩放引导四秒吸气、两秒屏息与四秒呼气的呼吸节奏器，全程实时显示倒计时。",
    hint: "点击中央圆环开始呼吸引导，再次点击即可停止",
    category: "blocks",
  }),
  createUxDoc({
    slug: "canary-rollout",
    pascal: "CanaryRollout",
    title: "Canary rollout",
    summary: "金丝雀灰度发布控制台，分步提升放量比例并同步点亮用户网格，支持随时一键回滚。",
    hint: "分步点击发布按钮提升比例，或点击回滚立即撤回",
    category: "blocks",
  }),
  createUxDoc({
    slug: "capacity-dispatcher",
    pascal: "CapacityDispatcher",
    title: "Workload dispatcher",
    summary: "按成员剩余容量分配待办任务的工作负载调度器，点击成员即刻派单并刷新占用进度条。",
    hint: "点击尚有余力的成员头像，将顶部任务指派给对方",
    category: "blocks",
  }),
  createUxDoc({
    slug: "chat-composer-reply",
    pascal: "ChatComposerReply",
    title: "Swipe-to-reply chat",
    summary: "支持右滑消息触发引用回复的聊天组件，发送气泡从输入框升起并伴随对方输入中动态回应。",
    hint: "向右拖拽对方消息或点击回复箭头，发送后看回复",
    category: "blocks",
  }),
];
