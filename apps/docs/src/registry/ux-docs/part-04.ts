/** 交互组件文档分片 04。 */
import { ShortcutRecorderBasic } from "@/demos/shortcut-recorder/basic";
import { SignaturePadBasic } from "@/demos/signature-pad/basic";
import { SlotBookingBasic } from "@/demos/slot-booking/basic";
import { SpectrumColorPickerBasic } from "@/demos/spectrum-color-picker/basic";
import { SquashToggleBasic } from "@/demos/squash-toggle/basic";
import { StarRatingBasic } from "@/demos/star-rating/basic";
import { StepperRollingBasic } from "@/demos/stepper-rolling/basic";
import { SunMoonToggleBasic } from "@/demos/sun-moon-toggle/basic";
import { TagInputBasic } from "@/demos/tag-input/basic";
import { ThemeModeToggleBasic } from "@/demos/theme-mode-toggle/basic";
import { TrendingSearchRollBasic } from "@/demos/trending-search-roll/basic";
import { UnitConverterBasic } from "@/demos/unit-converter/basic";
import { AnnouncementBannerBasic } from "@/demos/announcement-banner/basic";
import { AnnouncementBarBasic } from "@/demos/announcement-bar/basic";
import { AnnouncementPillBasic } from "@/demos/announcement-pill/basic";
import { BottomSheetDetentsBasic } from "@/demos/bottom-sheet-detents/basic";
import { BulkSelectionDockBasic } from "@/demos/bulk-selection-dock/basic";
import { ConfirmModalBasic } from "@/demos/confirm-modal/basic";
import { CookieBannerBasic } from "@/demos/cookie-banner/basic";
import { CookieConsentBasic } from "@/demos/cookie-consent/basic";
import { CookiePreferencesBasic } from "@/demos/cookie-preferences/basic";
import { DetailSidePanelBasic } from "@/demos/detail-side-panel/basic";
import { DirectionalSpringTooltipBasic } from "@/demos/directional-spring-tooltip/basic";
import { DynamicIslandBasic } from "@/demos/dynamic-island/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_04: ComponentDoc[] = [
  createUxDoc({
    slug: "shortcut-recorder",
    pascal: "ShortcutRecorder",
    title: "Shortcut recorder",
    summary: "通过直接按键录制快捷键的输入框，点击键帽并按下修饰组合键即可完成绑定。",
    hint: "点击键帽后按下组合快捷键",
    category: "forms",
    Demo: ShortcutRecorderBasic,
  }),
  createUxDoc({
    slug: "signature-pad",
    pascal: "SignaturePad",
    title: "Signature pad",
    summary: "根据书写速度自动调节笔触粗细的手写签名板，完成后可将笔迹盖印为红色签章。",
    hint: "手写签名后点击完成盖章",
    category: "forms",
    Demo: SignaturePadBasic,
  }),
  createUxDoc({
    slug: "slot-booking",
    pascal: "SlotBooking",
    title: "Booking slot that splits to confirm",
    summary: "选中日期后依次浮现可选时段，点击时段按钮自动拆分出确认按钮以完成预约。",
    hint: "选择日期与时段后点击确认",
    category: "forms",
    Demo: SlotBookingBasic,
  }),
  createUxDoc({
    slug: "spectrum-color-picker",
    pascal: "SpectrumColorPicker",
    title: "Color picker",
    summary: "提供饱和度面板、色相条与 HEX 输入的拾色器，选色切换时手柄以弹性轨迹跳转。",
    hint: "拖动选色面板或点击色块",
    category: "forms",
    Demo: SpectrumColorPickerBasic,
  }),
  createUxDoc({
    slug: "squash-toggle",
    pascal: "SquashToggle",
    title: "Stretchy switch",
    summary: "切换状态时滑块圆钮如橡胶般拉伸回弹，内部符号重绘切换且支持直接左右拖拽。",
    hint: "点击开关或左右拖动圆钮",
    category: "forms",
    Demo: SquashToggleBasic,
  }),
  createUxDoc({
    slug: "star-rating",
    pascal: "StarRating",
    title: "Star rating",
    summary: "鼠标滑过实时预览星级高亮，点击确认后星星带火花特效依次弹出并联动匹配评分文案。",
    hint: "悬停并点击星星完成评分",
    category: "forms",
    Demo: StarRatingBasic,
  }),
  createUxDoc({
    slug: "stepper-rolling",
    pascal: "StepperRolling",
    title: "Rolling quantity stepper",
    summary: "加减操作时数字如机械表盘般垂直滚转，总价同步计算且达到上下限边界时轻晃提示。",
    hint: "点击加减号在限值内调整",
    category: "forms",
    Demo: StepperRollingBasic,
  }),
  createUxDoc({
    slug: "sun-moon-toggle",
    pascal: "SunMoonToggle",
    title: "Day–night sky switch",
    summary: "切换昼夜主题的天空开关，太阳滑过变为带陨石坑的月亮，云朵下沉同时繁星浮现闪烁。",
    hint: "点击开关切换白天与夜晚",
    category: "forms",
    Demo: SunMoonToggleBasic,
  }),
  createUxDoc({
    slug: "tag-input",
    pascal: "TagInput",
    title: "Colored tag input",
    summary: "回车即可将输入文本转为彩色标签并支持点击推荐词填充，空框连按退格键可高亮并删去末项。",
    hint: "输入词条回车或点下方推荐词",
    category: "forms",
    Demo: TagInputBasic,
  }),
  createUxDoc({
    slug: "theme-mode-toggle",
    pascal: "ThemeModeToggle",
    title: "Day–night dark mode toggle",
    summary:
      "内置昼夜天色画面的暗黑模式开关，点击后太阳化作月牙，云朵沉落同时星光闪耀且不受外部主题影响。",
    hint: "点击开关切换白天与黑夜视图",
    category: "forms",
    Demo: ThemeModeToggleBasic,
  }),
  createUxDoc({
    slug: "trending-search-roll",
    pascal: "TrendingSearchRoll",
    title: "Rolling trending searches",
    summary:
      "搜索框下方滚动播放实时热搜词条与排名标记，点击展开前十榜单并在更新时动态换位且支持填入。",
    hint: "点击热搜条展开榜单并选词填入",
    category: "forms",
    Demo: TrendingSearchRollBasic,
  }),
  createUxDoc({
    slug: "unit-converter",
    pascal: "UnitConverter",
    title: "Two-way unit converter",
    summary: "支持双向实时联动换算的长度单位转换器，修改任一侧数值或切换计量单位后另一侧立即更新。",
    hint: "修改左侧数值或切换单位下拉",
    category: "forms",
    Demo: UnitConverterBasic,
  }),
  createUxDoc({
    slug: "announcement-banner",
    pascal: "AnnouncementBanner",
    title: "Rolling announcement banner",
    summary: "页面顶部公告条自动向上轮播并带倒计时条，支持悬停暂停、关闭收起及铃铛重开。",
    hint: "观察公告轮播或用箭头切换，关闭后可用铃铛重开",
    category: "overlays",
    Demo: AnnouncementBannerBasic,
  }),
  createUxDoc({
    slug: "announcement-bar",
    pascal: "AnnouncementBar",
    title: "Announcement pill",
    summary: "胶囊形态的多条公告轮播组件，支持悬停暂停与关闭后折叠为可再次展开的图标按钮。",
    hint: "观察公告滚动，点击关闭按钮折叠后再点图标重开",
    category: "overlays",
    Demo: AnnouncementBarBasic,
  }),
  createUxDoc({
    slug: "announcement-pill",
    pascal: "AnnouncementPill",
    title: "Shining expandable announcement pill",
    summary: "带扫光动效的胶囊公告条，悬停高亮并前推箭头，点击即可向下展开最新三条更新。",
    hint: "悬停胶囊查看扫光，再点击展开或收起更新列表",
    category: "overlays",
    Demo: AnnouncementPillBasic,
  }),
  createUxDoc({
    slug: "bottom-sheet-detents",
    pascal: "BottomSheetDetents",
    title: "Bottom sheet with three detents",
    summary: "支持三段停靠高度的底部抽屉，拖拽跟手并结合惯性弹性吸附，完全展开时背景微缩变暗。",
    hint: "上下拖拽抽屉顶部手柄，或点击手柄逐档切换高度",
    category: "overlays",
    Demo: BottomSheetDetentsBasic,
  }),
  createUxDoc({
    slug: "bulk-selection-dock",
    pascal: "BulkSelectionDock",
    title: "Bulk selection dock",
    summary: "多文件批量操作悬浮坞，勾选文件后底部浮出动作条并在归档后支持即时撤销恢复。",
    hint: "勾选两张以上文件卡片，然后点击底部归档按钮",
    category: "overlays",
    Demo: BulkSelectionDockBasic,
  }),
  createUxDoc({
    slug: "confirm-modal",
    pascal: "ConfirmModal",
    title: "Delete confirmation",
    summary: "不可撤销操作的二次确认弹窗，点击删除时垃圾桶掀盖吞入文件后合盖收起，兼顾安全与反馈。",
    hint: "点击删除按钮观看动画，或按取消与 Esc 关闭",
    category: "overlays",
    Demo: ConfirmModalBasic,
  }),
  createUxDoc({
    slug: "cookie-banner",
    pascal: "CookieBanner",
    title: "Cookie banner",
    summary: "顶部趴着晃动曲奇的隐私弹窗，点击允许后曲奇被咬下一口掉渣并化作感谢胶囊飘然收起。",
    hint: "分别点击允许全部与仅必要选项，观察曲奇变化",
    category: "overlays",
    Demo: CookieBannerBasic,
  }),
  createUxDoc({
    slug: "cookie-consent",
    pascal: "CookieConsent",
    title: "Cookie consent with a bite",
    summary: "底部升起的 Cookie 设置横幅，展开可调分析与营销开关，保存后咬碎曲奇并留存左下角按钮。",
    hint: "打开设置切换开关并保存，再点左下角曲奇重开",
    category: "overlays",
    Demo: CookieConsentBasic,
  }),
  createUxDoc({
    slug: "cookie-preferences",
    pascal: "CookiePreferences",
    title: "Cookie preferences",
    summary:
      "与上方曲奇联动的偏好设置面板，每开启一个开关便往曲奇上压入一颗巧克力豆，保存时欢快跃起。",
    hint: "拨动各项权限开关，观察上方曲奇的巧克力豆变化",
    category: "overlays",
    Demo: CookiePreferencesBasic,
  }),
  createUxDoc({
    slug: "detail-side-panel",
    pascal: "DetailSidePanel",
    title: "Detail side panel from a list row",
    summary: "点击列表行从右侧滑出的详情侧边面板，支持通过顶部箭头或快捷键上下切换客户并联动高亮。",
    hint: "点击列表中任意一行，再用面板箭头切换上下客户",
    category: "overlays",
    Demo: DetailSidePanelBasic,
  }),
  createUxDoc({
    slug: "directional-spring-tooltip",
    pascal: "DirectionalSpringTooltip",
    title: "Tooltip",
    summary: "工具栏指针悬停即弹出带箭头与快捷键的提示气泡，平行移向相邻按钮时平滑滑动且零延迟。",
    hint: "缓慢横向扫过工具栏按钮，按 Esc 可关闭提示",
    category: "overlays",
    Demo: DirectionalSpringTooltipBasic,
  }),
  createUxDoc({
    slug: "dynamic-island",
    pascal: "DynamicIsland",
    title: "Dynamic Island",
    summary: "黑色药丸灵动岛容器，点击弹性展开并支持左右滑动切换倒计时、音乐与来电状态。",
    hint: "点击药丸展开面板，左右滑动切换实时活动",
    category: "overlays",
    Demo: DynamicIslandBasic,
  }),
];
