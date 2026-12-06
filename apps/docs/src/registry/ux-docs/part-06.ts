/** 交互组件文档分片 06。 */
import { CircularThemeSwitchBasic } from "@/demos/circular-theme-switch/basic";
import { CollapsingLargeTitleBasic } from "@/demos/collapsing-large-title/basic";
import { CommandPaletteBasic } from "@/demos/command-palette/basic";
import { ContextMenuOriginBasic } from "@/demos/context-menu-origin/basic";
import { DashboardSidebarBasic } from "@/demos/dashboard-sidebar/basic";
import { DropdownMenuStaggerBasic } from "@/demos/dropdown-menu-stagger/basic";
import { HamburgerFullscreenBasic } from "@/demos/hamburger-fullscreen/basic";
import { HideOnScrollHeaderBasic } from "@/demos/hide-on-scroll-header/basic";
import { IndexScrubberBasic } from "@/demos/index-scrubber/basic";
import { LanguagePickerBasic } from "@/demos/language-picker/basic";
import { LocaleSwitchBasic } from "@/demos/locale-switch/basic";
import { MagnifyDockBasic } from "@/demos/magnify-dock/basic";
import { MegaMenuMorphBasic } from "@/demos/mega-menu-morph/basic";
import { MetroBasic } from "@/demos/metro/basic";
import { MobileDrillMenuBasic } from "@/demos/mobile-drill-menu/basic";
import { NestedTreeBasic } from "@/demos/nested-tree/basic";
import { NumberPaginationBasic } from "@/demos/number-pagination/basic";
import { PageTransitionCurtainBasic } from "@/demos/page-transition-curtain/basic";
import { PaginationSlideBasic } from "@/demos/pagination-slide/basic";
import { PeriodSegmentedControlBasic } from "@/demos/period-segmented-control/basic";
import { ProductDropdownMenuBasic } from "@/demos/product-dropdown-menu/basic";
import { PushNavigationStackBasic } from "@/demos/push-navigation-stack/basic";
import { ResponsiveSiteHeaderBasic } from "@/demos/responsive-site-header/basic";
import { RevealFooterBasic } from "@/demos/reveal-footer/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_06: ComponentDoc[] = [
  createUxDoc({
    slug: "circular-theme-switch",
    pascal: "CircularThemeSwitch",
    title: "Circular-reveal dark mode",
    summary: "从顶栏图标位置向外圆形扩散切换深浅色主题的开关，文字、卡片与图表配色同步实时切换。",
    hint: "点击右上角太阳或月亮图标，观察圆形扩散换肤",
    category: "forms",
    Demo: CircularThemeSwitchBasic,
  }),
  createUxDoc({
    slug: "collapsing-large-title",
    pascal: "CollapsingLargeTitle",
    title: "Collapsing large title",
    summary: "随列表上滑平滑收拢为顶栏居中标题的导航区，搜索框折叠隐去并呈现毛玻璃与细线分隔。",
    hint: "在列表区域上下滑动，观察大标题与搜索框的变化",
    category: "navigation",
    Demo: CollapsingLargeTitleBasic,
  }),
  createUxDoc({
    slug: "command-palette",
    pascal: "CommandPalette",
    title: "Command palette",
    summary: "从搜索胶囊向下展开的全局命令面板，输入实时高亮过滤结果并支持键盘上下选择与执行。",
    hint: "输入关键词筛选命令，方向键选择、回车执行",
    category: "overlays",
    Demo: CommandPaletteBasic,
  }),
  createUxDoc({
    slug: "context-menu-origin",
    pascal: "ContextMenuOrigin",
    title: "Right-click context menu",
    summary: "从光标处绽放的右键上下文菜单，靠近边缘自动反向展开且二级分享菜单由侧方滑入。",
    hint: "在文件卡片上右键或点击更多按钮呼出操作菜单",
    category: "navigation",
    Demo: ContextMenuOriginBasic,
  }),
  createUxDoc({
    slug: "dashboard-sidebar",
    pascal: "DashboardSidebar",
    title: "Collapsible sidebar",
    summary: "支持弹性高亮切换与边缘圆钮折叠的后台侧边栏，收起时文字融隐并流畅收缩为纯图标窄栏。",
    hint: "点击切换导航项，再用右侧圆钮折叠或展开侧边栏",
    category: "navigation",
    Demo: DashboardSidebarBasic,
  }),
  createUxDoc({
    slug: "dropdown-menu-stagger",
    pascal: "DropdownMenuStagger",
    title: "Account switcher menu",
    summary: "点击底部账号胶囊向上展开工作区菜单，菜单项依次浮现且高亮条随指针流畅跟随。",
    hint: "点击底部账号胶囊展开菜单并切换工作区",
    category: "navigation",
    Demo: DropdownMenuStaggerBasic,
  }),
  createUxDoc({
    slug: "hamburger-fullscreen",
    pascal: "HamburgerFullscreen",
    title: "Full-screen menu from the button",
    summary: "汉堡按钮三线折叠为叉号的同时菜单背景从按钮处圆形扩散全屏，大字导航条目逐行升起。",
    hint: "点击右上角按钮开关全屏菜单，Esc 也可关闭",
    category: "navigation",
    Demo: HamburgerFullscreenBasic,
  }),
  createUxDoc({
    slug: "hide-on-scroll-header",
    pascal: "HideOnScrollHeader",
    title: "Hide-on-scroll header",
    summary:
      "随滚动显隐的智能页头，向下滚动时收起腾出阅读空间，稍向上滚即带毛玻璃背景与阅读进度条滑回。",
    hint: "在卡片内向下滚动隐藏页头，再稍微上滚唤回",
    category: "navigation",
    Demo: HideOnScrollHeaderBasic,
  }),
  createUxDoc({
    slug: "index-scrubber",
    pascal: "IndexScrubber",
    title: "Scrubbable contact index",
    summary:
      "联系人列表右侧可擦洗字母索引条，滑动时邻近字母向左凸起放大且悬浮气泡随手指精准跳转分组。",
    hint: "在右侧字母索引栏上下滑动或悬停快速跳转",
    category: "navigation",
    Demo: IndexScrubberBasic,
  }),
  createUxDoc({
    slug: "language-picker",
    pascal: "LanguagePicker",
    title: "Language picker",
    summary: "地球按钮语言选择器，切换语言时地球经线随之旋转，按钮标签与宽度平滑自适应新语言文字。",
    hint: "点击地球按钮展开列表并选择目标语言",
    category: "navigation",
    Demo: LanguagePickerBasic,
  }),
  createUxDoc({
    slug: "locale-switch",
    pascal: "LocaleSwitch",
    title: "Language switch with text swap",
    summary:
      "站点页头多语言切换器，选中语言后整页菜单、标题与按钮文字自上而下依次换入并自适应宽度。",
    hint: "点击右上角地球按钮并在下拉菜单中切换语言",
    category: "navigation",
    Demo: LocaleSwitchBasic,
  }),
  createUxDoc({
    slug: "magnify-dock",
    pascal: "MagnifyDock",
    title: "Cursor-magnified app dock",
    summary:
      "底部应用坞随指针靠近平滑放大抬升图标并推开邻位让出空间，点击图标弹跳启动并亮起运行圆点。",
    hint: "在底部应用坞上左右移动指针，点击启动图标",
    category: "navigation",
    Demo: MagnifyDockBasic,
  }),
  createUxDoc({
    slug: "mega-menu-morph",
    pascal: "MegaMenuMorph",
    title: "Morphing mega menu",
    summary: "顶部菜单悬停切换时，下拉面板平滑变形并滑移至对应菜单下方，内部内容随移动方向横移。",
    hint: "在顶部菜单项间移动光标，或用键盘切换",
    category: "navigation",
    Demo: MegaMenuMorphBasic,
  }),
  createUxDoc({
    slug: "metro",
    pascal: "Metro",
    title: "Transit route picker",
    summary: "在线路图上对比直达与换乘出行方案，切换路线即可加深高亮对应区段并突出显示预计耗时。",
    hint: "点击下方按钮在两条路线间切换对比",
    category: "navigation",
    Demo: MetroBasic,
  }),
  createUxDoc({
    slug: "mobile-drill-menu",
    pascal: "MobileDrillMenu",
    title: "Step-in mobile submenu",
    summary:
      "移动端汉堡菜单展开后支持逐层钻取子菜单，左右滑动切换层级并同步更新顶部标题与返回按钮。",
    hint: "点击菜单图标进入子菜单，再点击返回",
    category: "navigation",
    Demo: MobileDrillMenuBasic,
  }),
  createUxDoc({
    slug: "nested-tree",
    pascal: "NestedTree",
    title: "Nested file tree",
    summary: "嵌套层级文件树组件，支持展开或折叠文件夹查看缩进内容，并持续高亮当前选中的文件。",
    hint: "点击文件夹展开或收起，并点选任意文件",
    category: "navigation",
    Demo: NestedTreeBasic,
  }),
  createUxDoc({
    slug: "number-pagination",
    pascal: "NumberPagination",
    title: "Pagination",
    summary:
      "等宽七槽数字分页条，当前页高亮胶囊随切换弹性滑移，翻页窗口滚动更新且首尾按钮自动置灰。",
    hint: "点击下一页或任意页码观察胶囊滑移效果",
    category: "navigation",
    Demo: NumberPaginationBasic,
  }),
  createUxDoc({
    slug: "page-transition-curtain",
    pascal: "PageTransitionCurtain",
    title: "Curtain page transition",
    summary:
      "切换顶部导航页面时底部升起过渡幕布并短暂显示目标页名称，幕布收起后新页面内容按序浮现。",
    hint: "点击顶部菜单中的不同页面观察幕布转场",
    category: "navigation",
    Demo: PageTransitionCurtainBasic,
  }),
  createUxDoc({
    slug: "pagination-slide",
    pascal: "PaginationSlide",
    title: "Stretching pagination",
    summary: "拉伸回弹分页器在切页时先伸长高亮胶囊再收拢到位，大号页码上下滚动并伴随上方图块飞入。",
    hint: "点击页码或用左右方向键跨页切换体验",
    category: "navigation",
    Demo: PaginationSlideBasic,
  }),
  createUxDoc({
    slug: "period-segmented-control",
    pascal: "PeriodSegmentedControl",
    title: "Period segmented control",
    summary:
      "时间周期分段控制器在切换日、周、月、年时滑块弹性伸展移动，大数字计数过渡且折线图同步重绘。",
    hint: "点击日/周/月/年或按左右键切换周期",
    category: "navigation",
    Demo: PeriodSegmentedControlBasic,
  }),
  createUxDoc({
    slug: "product-dropdown-menu",
    pascal: "ProductDropdownMenu",
    title: "Product dropdown",
    summary:
      "悬停触发的产品下拉菜单从按钮下方弹性展开并翻转箭头，移动光标时菜单项柔和背景随之丝滑跟随。",
    hint: "悬停或点击产品按钮，支持方向键与 Esc",
    category: "navigation",
    Demo: ProductDropdownMenuBasic,
  }),
  createUxDoc({
    slug: "push-navigation-stack",
    pascal: "PushNavigationStack",
    title: "Push navigation stack",
    summary:
      "移动端推入式导航栈在点击条目后从右侧滑入详情页并使底层退暗，支持从左边缘向右拖拽跟手返回。",
    hint: "点击列表项进入详情，点返回或从左缘右滑",
    category: "navigation",
    Demo: PushNavigationStackBasic,
  }),
  createUxDoc({
    slug: "responsive-site-header",
    pascal: "ResponsiveSiteHeader",
    title: "Mobile header menu",
    summary:
      "手机端顶部导航栏点击汉堡图标时双线交叉为关闭符，栏体向下伸展依次落入导航链接与行动按钮。",
    hint: "点击右侧汉堡图标展开或收起移动端菜单",
    category: "navigation",
    Demo: ResponsiveSiteHeaderBasic,
  }),
  createUxDoc({
    slug: "reveal-footer",
    pascal: "RevealFooter",
    title: "Curtain-reveal footer",
    summary:
      "幕布揭幕式固定页脚在滚至页面底端时由正文上移露出，伴随品牌字标浮现并提供带即时校验的订阅框。",
    hint: "滚动至卡片最底部揭开底层固定的页脚",
    category: "navigation",
    Demo: RevealFooterBasic,
  }),
];
