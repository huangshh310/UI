/** 交互组件文档分片 17。 */
import { CancelSaveOfferBasic } from "@/demos/cancel-save-offer/basic";
import { CartDrawerBasic } from "@/demos/cart-drawer/basic";
import { CheckoutStepperBasic } from "@/demos/checkout-stepper/basic";
import { CoffeeCupSizeBasic } from "@/demos/coffee-cup-size/basic";
import { CompareTrayBasic } from "@/demos/compare-tray/basic";
import { CouponApplyBasic } from "@/demos/coupon-apply/basic";
import { CouponTearBasic } from "@/demos/coupon-tear/basic";
import { CtaBannerBasic } from "@/demos/cta-banner/basic";
import { CustomerLogosBasic } from "@/demos/customer-logos/basic";
import { DeliveryCutoffBasic } from "@/demos/delivery-cutoff/basic";
import { DetailExpandBasic } from "@/demos/detail-expand/basic";
import { EventRsvpCardBasic } from "@/demos/event-rsvp-card/basic";
import { FaqAccordionBasic } from "@/demos/faq-accordion/basic";
import { FaqSectionBasic } from "@/demos/faq-section/basic";
import { FeatureGridBasic } from "@/demos/feature-grid/basic";
import { FloatingUiHeroBasic } from "@/demos/floating-ui-hero/basic";
import { GlowBorderCtaBasic } from "@/demos/glow-border-cta/basic";
import { GridBeamHeroBasic } from "@/demos/grid-beam-hero/basic";
import { HeroStaggerIntroBasic } from "@/demos/hero-stagger-intro/basic";
import { IntegrationOrbitBasic } from "@/demos/integration-orbit/basic";
import { LogoWallCycleBasic } from "@/demos/logo-wall-cycle/basic";
import { MiniCartBasic } from "@/demos/mini-cart/basic";
import { PaymentMethodsBasic } from "@/demos/payment-methods/basic";
import { PlanCompareTableBasic } from "@/demos/plan-compare-table/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_17: ComponentDoc[] = [
  createUxDoc({
    slug: "cancel-save-offer",
    pascal: "CancelSaveOffer",
    title: "Save offer before canceling",
    summary: "订阅取消挽留弹窗流程，根据用户选择的离开原因匹配专属折扣或暂停方案并更新卡片。",
    hint: "点击取消订阅并选择离开原因，查看定制挽留方案",
    category: "commerce",
    Demo: CancelSaveOfferBasic,
  }),
  createUxDoc({
    slug: "cart-drawer",
    pascal: "CartDrawer",
    title: "Cart drawer with free-shipping bar",
    summary: "带免邮进度条的右侧滑入购物车抽屉，加购触发闪烁高亮并随数量增减实时滚动汇总金额。",
    hint: "点击加入购物车，在抽屉中增减数量或移除商品",
    category: "commerce",
    Demo: CartDrawerBasic,
  }),
  createUxDoc({
    slug: "checkout-stepper",
    pascal: "CheckoutStepper",
    title: "Checkout steps",
    summary: "串联购物车、配送、支付与完成的结账步骤条，推进时连接线注满色彩且当前步带呼吸光环。",
    hint: "点击步骤节点前后切换进度，也支持左右方向键",
    category: "commerce",
    Demo: CheckoutStepperBasic,
  }),
  createUxDoc({
    slug: "coffee-cup-size",
    pascal: "CoffeeCupSize",
    title: "Coffee cup that fits its size",
    summary: "选定杯型时杯身弹性缩放并注入咖啡液面，加浓与奶泡选项实时改变色泽、泡沫与滚动价格。",
    hint: "切换下方杯型大小，再调整浓缩份数与牛奶开关",
    category: "commerce",
    Demo: CoffeeCupSizeBasic,
  }),
  createUxDoc({
    slug: "compare-tray",
    pascal: "CompareTray",
    title: "Product compare tray",
    summary: "勾选商品后从底部升起的商品对比托盘，集齐两件以上可展开对比表并自动标出最优参数。",
    hint: "勾选两到三件商品加入对比，再点击展开对比表",
    category: "commerce",
    Demo: CompareTrayBasic,
  }),
  createUxDoc({
    slug: "coupon-apply",
    pascal: "CouponApply",
    title: "Apply a coupon",
    summary: "输入优惠码后在券面重重盖上已应用印章、划掉原价并向下滚动显示折后价的优惠券输入框。",
    hint: "输入预设优惠码点击应用，输入错误码看抖动提示",
    category: "commerce",
    Demo: CouponApplyBasic,
  }),
  createUxDoc({
    slug: "coupon-tear",
    pascal: "CouponTear",
    title: "Tear-off discount coupon",
    summary:
      "带秒级过期倒计时的可撕式折扣券，拖拽或点击右侧副券沿虚线撕开即可显露优惠码与复制按钮。",
    hint: "点击优惠券右侧领取副券撕开，再点击复制优惠码",
    category: "commerce",
    Demo: CouponTearBasic,
  }),
  createUxDoc({
    slug: "cta-banner",
    pascal: "CtaBanner",
    title: "CTA card",
    summary: "带鼠标跟随柔光与周期扫光按钮的渐变号召行动卡片，按压按钮呈现细腻的挤压弹性反馈。",
    hint: "在卡片上移动指针观察光晕，再点击号召行动按钮",
    category: "commerce",
    Demo: CtaBannerBasic,
  }),
  createUxDoc({
    slug: "customer-logos",
    pascal: "CustomerLogos",
    title: "Customer logo strip",
    summary: "两端渐隐缓缓流动的客户标识展示带，鼠标悬停时平滑减速静止并单独锐化指针所在的标志。",
    hint: "将指针悬停在流动的客户标志带上查看交互效果",
    category: "commerce",
    Demo: CustomerLogosBasic,
  }),
  createUxDoc({
    slug: "delivery-cutoff",
    pascal: "DeliveryCutoff",
    title: "Delivery promise with order cutoff",
    summary:
      "商品页实时配送截止倒计时条，切换至偏远地区时自动顺延送达日期并在物流节点插入轮渡环节。",
    hint: "点击配送地址按钮切换不同地区，观察时效变化",
    category: "commerce",
    Demo: DeliveryCutoffBasic,
  }),
  createUxDoc({
    slug: "detail-expand",
    pascal: "DetailExpand",
    title: "Expandable product details",
    summary: "商品详情页长文渐隐折叠组件，展开时平滑撑开真实高度，收起时自动回滚至详情顶部不迷路。",
    hint: "向下滚动并点击展开全部，文末再点击收起详情",
    category: "commerce",
    Demo: DetailExpandBasic,
  }),
  createUxDoc({
    slug: "event-rsvp-card",
    pascal: "EventRsvpCard",
    title: "Event RSVP card",
    summary: "活动出席确认卡片，选择参加后头像插入参与者前列并伴随礼花与日历添加按钮展开。",
    hint: "切换出席状态按钮，也可用左右方向键操作",
    category: "commerce",
    Demo: EventRsvpCardBasic,
  }),
  createUxDoc({
    slug: "faq-accordion",
    pascal: "FaqAccordion",
    title: "FAQ accordion",
    summary: "手风琴式常见问题面板，点击问题时展开回答并将加号平滑旋转为减号，保持单项展开。",
    hint: "点击问题展开或收起，支持上下键与回车操作",
    category: "commerce",
    Demo: FaqAccordionBasic,
  }),
  createUxDoc({
    slug: "faq-section",
    pascal: "FaqSection",
    title: "FAQ accordion",
    summary: "四项问答组成的页面级折叠区块，切换问题时回答平滑展开且加号竖笔旋转平放为减号。",
    hint: "点击问题切换展开状态，支持上下方向键导航",
    category: "commerce",
    Demo: FaqSectionBasic,
  }),
  createUxDoc({
    slug: "feature-grid",
    pascal: "FeatureGrid",
    title: "Feature tiles",
    summary: "四宫格功能特性展示卡片，悬停或聚焦卡片时轻微上浮并触发对应图标的专属微动效。",
    hint: "移动指针依次经过四张卡片查看图标微动效",
    category: "commerce",
    Demo: FeatureGridBasic,
  }),
  createUxDoc({
    slug: "floating-ui-hero",
    pascal: "FloatingUiHero",
    title: "Cursor-parallax floating UI hero",
    summary: "首屏主界面四周悬浮多张功能微卡片，随指针产生不同景深的视差偏移并定时轮播收款额。",
    hint: "在卡片区域内移动指针感受多层视差浮动",
    category: "commerce",
    Demo: FloatingUiHeroBasic,
  }),
  createUxDoc({
    slug: "glow-border-cta",
    pascal: "GlowBorderCta",
    title: "Glow-border sign-up CTA",
    summary: "页面底部流光边框注册行动卡，流光随悬停加速，点击加载后切换为收件箱提示并累加团队数。",
    hint: "悬停主按钮观察边框流光，点击体验状态切换",
    category: "commerce",
    Demo: GlowBorderCtaBasic,
  }),
  createUxDoc({
    slug: "grid-beam-hero",
    pascal: "GridBeamHero",
    title: "Grid-beam hero background",
    summary: "暗色首屏背景中光束沿网格线纵横穿梭拖尾，指针移动时会仅点亮周围的局部网格线条。",
    hint: "在卡片区域内移动指针点亮周围隐藏网格",
    category: "commerce",
    Demo: GridBeamHeroBasic,
  }),
  createUxDoc({
    slug: "hero-stagger-intro",
    pascal: "HeroStaggerIntro",
    title: "Staggered hero entrance",
    summary: "落地页首屏错峰入场编排，导航、徽章、逐词标题与产品界面按节奏依次升起并从模糊聚焦。",
    hint: "点击右上角重播按钮再次观看首屏入场顺序",
    category: "commerce",
    Demo: HeroStaggerIntroBasic,
  }),
  createUxDoc({
    slug: "integration-orbit",
    pascal: "IntegrationOrbit",
    title: "Orbiting integrations",
    summary:
      "产品标识居中、生态工具图标沿内外双轨道反向公转的集成展示区，悬停图标可连线展示数据流。",
    hint: "将指针停留在任意旋转的工具图标上查看连接",
    category: "commerce",
    Demo: IntegrationOrbitBasic,
  }),
  createUxDoc({
    slug: "logo-wall-cycle",
    pascal: "LogoWallCycle",
    title: "Cycling customer logo wall",
    summary:
      "客户品牌标志轮播墙，各单元格错开时间由模糊转清晰替换上新，悬停单格时暂停并滑出案例链接。",
    hint: "将指针停留在任意品牌格子上暂停轮播看链接",
    category: "commerce",
    Demo: LogoWallCycleBasic,
  }),
  createUxDoc({
    slug: "mini-cart",
    pascal: "MiniCart",
    title: "Add to cart",
    summary: "点击加购后商品图沿弧线飞入购物车图标，图标随之轻晃并弹出弹性递增的数量徽章。",
    hint: "多次点击加入按钮观察飞入购物车动效",
    category: "commerce",
    Demo: MiniCartBasic,
  }),
  createUxDoc({
    slug: "payment-methods",
    pascal: "PaymentMethods",
    title: "Payment method",
    summary:
      "结账支付方式单选卡片组，展示银行卡与多种本地电子钱包标识，选框随切换弹性滑移并点亮圆点。",
    hint: "点击或使用方向键切换不同的支付方式",
    category: "commerce",
    Demo: PaymentMethodsBasic,
  }),
  createUxDoc({
    slug: "plan-compare-table",
    pascal: "PlanCompareTable",
    title: "Plan comparison with differences only",
    summary:
      "三档方案横向对比表支持表头吸顶与悬停整列高亮，开启仅看差异开关即可自动折叠完全相同的行。",
    hint: "悬停表格列并开启右上角仅看差异开关",
    category: "commerce",
    Demo: PlanCompareTableBasic,
  }),
];
