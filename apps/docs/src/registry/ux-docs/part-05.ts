/** 交互组件文档分片 05。 */
import { FilterDrawerBasic } from "@/demos/filter-drawer/basic";
import { GuidedSpotlightBasic } from "@/demos/guided-spotlight/basic";
import { InlineAlertDismissBasic } from "@/demos/inline-alert-dismiss/basic";
import { MorphPopoverBasic } from "@/demos/morph-popover/basic";
import { NotificationBellBasic } from "@/demos/notification-bell/basic";
import { PopoverAnchorBasic } from "@/demos/popover-anchor/basic";
import { QuoteShareTooltipBasic } from "@/demos/quote-share-tooltip/basic";
import { RecentPurchaseToastBasic } from "@/demos/recent-purchase-toast/basic";
import { ShareDialogBasic } from "@/demos/share-dialog/basic";
import { SharedElementDetailBasic } from "@/demos/shared-element-detail/basic";
import { SnackbarUndoBasic } from "@/demos/snackbar-undo/basic";
import { ToastNotificationsBasic } from "@/demos/toast-notifications/basic";
import { ToastStackBasic } from "@/demos/toast-stack/basic";
import { TodayPopupBasic } from "@/demos/today-popup/basic";
import { TooltipArrowBasic } from "@/demos/tooltip-arrow/basic";
import { TypeToDeleteBasic } from "@/demos/type-to-delete/basic";
import { UnsavedChangesBarBasic } from "@/demos/unsaved-changes-bar/basic";
import { UploadToastProgressBasic } from "@/demos/upload-toast-progress/basic";
import { A11yPanelBasic } from "@/demos/a11y-panel/basic";
import { AvatarAccountMenuBasic } from "@/demos/avatar-account-menu/basic";
import { BottomTabMobileBasic } from "@/demos/bottom-tab-mobile/basic";
import { BreadcrumbOverflowBasic } from "@/demos/breadcrumb-overflow/basic";
import { BreadcrumbPathBasic } from "@/demos/breadcrumb-path/basic";
import { CategoryChipScrollspyBasic } from "@/demos/category-chip-scrollspy/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_05: ComponentDoc[] = [
  createUxDoc({
    slug: "filter-drawer",
    pascal: "FilterDrawer",
    title: "Filter drawer with live result count",
    summary: "移动端商品筛选抽屉，实时滚动计算匹配数量，确认后列表精简重排并在顶部保留条件标签。",
    hint: "打开筛选抽屉调整条件并点击按钮查看结果",
    category: "overlays",
    Demo: FilterDrawerBasic,
  }),
  createUxDoc({
    slug: "guided-spotlight",
    pascal: "GuidedSpotlight",
    title: "Guided spotlight tour",
    summary: "应用界面聚光灯新手引导，遮罩镂空框随步骤流畅滑向各核心控件，并附带指向气泡说明。",
    hint: "点击开始导览并依序点下一步，Esc 可退出",
    category: "overlays",
    Demo: GuidedSpotlightBasic,
  }),
  createUxDoc({
    slug: "inline-alert-dismiss",
    pascal: "InlineAlertDismiss",
    title: "Collapsing inline alerts",
    summary:
      "可折叠关闭的内联告警列表，移除条目时下方告警平滑补位，错误行支持展开日志并在清空后恢复。",
    hint: "点击关闭告警或展开错误详情，清空后可恢复",
    category: "overlays",
    Demo: InlineAlertDismissBasic,
  }),
  createUxDoc({
    slug: "morph-popover",
    pascal: "MorphPopover",
    title: "Morphing popover",
    summary: "新建胶囊按钮连续膨胀变形为功能菜单面板，选定操作后平滑回缩并短暂提示已完成状态。",
    hint: "点击新建按钮展开菜单并选择任意操作",
    category: "overlays",
    Demo: MorphPopoverBasic,
  }),
  createUxDoc({
    slug: "notification-bell",
    pascal: "NotificationBell",
    title: "Notification bell dropdown",
    summary:
      "通知铃铛下拉面板在新消息到达时摇晃并弹出计数，支持单条标记已读及逐项清除全部未读圆点。",
    hint: "等待新消息到达，点击单条或全部标为已读",
    category: "overlays",
    Demo: NotificationBellBasic,
  }),
  createUxDoc({
    slug: "popover-anchor",
    pascal: "PopoverAnchor",
    title: "Reaction popover",
    summary:
      "锚点定位表情回应气泡从按钮处生长展开，选中表情后弹出计数标签并回缩收起，支持点击外部关闭。",
    hint: "在弹窗内选表情或点击已有标签增减回应",
    category: "overlays",
    Demo: PopoverAnchorBasic,
  }),
  createUxDoc({
    slug: "quote-share-tooltip",
    pascal: "QuoteShareTooltip",
    title: "Selection quote-share tooltip",
    summary:
      "文章划词高亮与引用工具气泡，选中句子后上方弹出操作栏，支持涂色永久高亮或一键复制引用文本。",
    hint: "点击或划选文中任意句子并使用气泡按钮",
    category: "overlays",
    Demo: QuoteShareTooltipBasic,
  }),
  createUxDoc({
    slug: "recent-purchase-toast",
    pascal: "RecentPurchaseToast",
    title: "Recent purchase notification",
    summary:
      "商城左下角实时下单提示，底部进度条走完自动淡出轮播，悬停可暂停计时并支持关闭不再提示。",
    hint: "悬停提示框暂停倒计时，并试试关闭按钮",
    category: "overlays",
    Demo: RecentPurchaseToastBasic,
  }),
  createUxDoc({
    slug: "share-dialog",
    pascal: "ShareDialog",
    title: "Share dialog with link access",
    summary: "支持切换访问权限的文档分享弹窗，复制链接后按钮转为对勾并依次弹出分享渠道。",
    hint: "修改访问权限后点击复制链接",
    category: "overlays",
    Demo: ShareDialogBasic,
  }),
  createUxDoc({
    slug: "shared-element-detail",
    pascal: "SharedElementDetail",
    title: "Card that expands into detail",
    summary: "点击卡片原地平滑放大铺满屏幕展开详情，关闭时沿原路径收缩回列表卡片位置。",
    hint: "点击卡片展开并点左上角关闭",
    category: "overlays",
    Demo: SharedElementDetailBasic,
  }),
  createUxDoc({
    slug: "snackbar-undo",
    pascal: "SnackbarUndo",
    title: "Swipe-to-delete with undo",
    summary: "左滑行条目即可触发折叠删除，底部弹出带倒计时圆环的通知条并支持一键撤销恢复。",
    hint: "左滑删除条目后点击撤销",
    category: "overlays",
    Demo: SnackbarUndoBasic,
  }),
  createUxDoc({
    slug: "toast-notifications",
    pascal: "ToastNotifications",
    title: "Toast notifications",
    summary: "带自绘对勾与倒计时进度条的堆叠轻提示，悬停可扇形展开并暂停计时，支持横划关闭或撤销。",
    hint: "多次保存后悬停或横划通知条",
    category: "overlays",
    Demo: ToastNotificationsBasic,
  }),
  createUxDoc({
    slug: "toast-stack",
    pascal: "ToastStack",
    title: "Stacking toasts",
    summary: "新消息自底部升至前排同时旧提示缩放退后叠放，悬停展开完整列表且支持状态平滑转化。",
    hint: "触发多条提示后悬停扇形展开",
    category: "overlays",
    Demo: ToastStackBasic,
  }),
  createUxDoc({
    slug: "today-popup",
    pascal: "TodayPopup",
    title: "Don’t-show-today event popup",
    summary:
      "支持拖拽切换三组轮播横幅的活动弹窗，勾选今日不再显示后收缩至右下角礼盒按钮并留言告别。",
    hint: "横划横幅后点击今日不再显示",
    category: "overlays",
    Demo: TodayPopupBasic,
  }),
  createUxDoc({
    slug: "tooltip-arrow",
    pascal: "TooltipArrow",
    title: "Gliding tooltip",
    summary: "同一工具栏内快速移动指针时无需等待直接平滑滑移的提示气泡，边缘自动内收保持箭头对准。",
    hint: "在上下工具栏按钮间快慢移动",
    category: "overlays",
    Demo: TooltipArrowBasic,
  }),
  createUxDoc({
    slug: "type-to-delete",
    pascal: "TypeToDelete",
    title: "Type-the-name delete confirmation",
    summary:
      "危险操作删除确认弹窗，需准确输入项目全称逐字点亮校验后方可执行，删除后卡片碎片消散并留撤销。",
    hint: "点击删除并输入项目名称确认",
    category: "overlays",
    Demo: TypeToDeleteBasic,
  }),
  createUxDoc({
    slug: "unsaved-changes-bar",
    pascal: "UnsavedChangesBar",
    title: "Unsaved changes bar",
    summary: "修改配置后自顶部滑落并滚动计数的未保存提示条，拦截误离操作并提供保存提交与放弃还原。",
    hint: "修改配置后尝试切换顶部菜单",
    category: "overlays",
    Demo: UnsavedChangesBarBasic,
  }),
  createUxDoc({
    slug: "upload-toast-progress",
    pascal: "UploadToastProgress",
    title: "Upload progress panel",
    summary:
      "顶部带总进度圆环与剩余时间的悬浮上传面板，单文件独立展示进度并在失败时提供重试与折叠列表。",
    hint: "点击上传文件并在失败后点重试",
    category: "overlays",
    Demo: UploadToastProgressBasic,
  }),
  createUxDoc({
    slug: "a11y-panel",
    pascal: "A11yPanel",
    title: "Live display settings panel",
    summary: "点击角落按钮展开显示设置面板，可实时调节字号、高对比度、链接高亮与行距。",
    hint: "点击右下角按钮，调节字号、对比度与链接高亮",
    category: "navigation",
    Demo: A11yPanelBasic,
  }),
  createUxDoc({
    slug: "avatar-account-menu",
    pascal: "AvatarAccountMenu",
    title: "Account menu",
    summary: "从用户头像处弹性展开的账户操作菜单，菜单项依次浮现并支持键盘导航与折叠收起。",
    hint: "点击头像展开菜单，使用上下方向键浏览选项",
    category: "navigation",
    Demo: AvatarAccountMenuBasic,
  }),
  createUxDoc({
    slug: "bottom-tab-mobile",
    pascal: "BottomTabMobile",
    title: "Notched bottom tab bar",
    summary: "带动态凹槽的移动端底部标签栏，选中项圆形按钮上浮的同时顶边滑出贴合的弧形凹口。",
    hint: "依次点击底部各个标签，也可用左右方向键切换",
    category: "navigation",
    Demo: BottomTabMobileBasic,
  }),
  createUxDoc({
    slug: "breadcrumb-overflow",
    pascal: "BreadcrumbOverflow",
    title: "Breadcrumb",
    summary: "自动折叠中间路径的面包屑导航，点击省略号横向弹开隐藏层级并支持回退截断后续路径。",
    hint: "点击省略号展开中间路径，再点击任意上级节点",
    category: "navigation",
    Demo: BreadcrumbOverflowBasic,
  }),
  createUxDoc({
    slug: "breadcrumb-path",
    pascal: "BreadcrumbPath",
    title: "Breadcrumb path",
    summary: "支持单行路径跳转的嵌套文件夹面包屑，点击上级目录向上回溯并可从下方进入子目录。",
    hint: "点击路径中的上级文件夹回溯，再从下方选子目录",
    category: "navigation",
    Demo: BreadcrumbPathBasic,
  }),
  createUxDoc({
    slug: "category-chip-scrollspy",
    pascal: "CategoryChipScrollspy",
    title: "Category chip bar that follows scroll",
    summary: "随菜单滚动自动定位的吸顶分类标签栏，高亮下划线滑向当前分组并保持标签居中可见。",
    hint: "向下滚动菜品列表，或直接点击顶部分类标签跳转",
    category: "navigation",
    Demo: CategoryChipScrollspyBasic,
  }),
];
