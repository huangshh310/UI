/** 交互组件文档分片 02。 */
import { AutocompleteComboboxBasic } from "@/demos/autocomplete-combobox/basic";
import { AutogrowTextareaCounterBasic } from "@/demos/autogrow-textarea-counter/basic";
import { AutosaveIndicatorBasic } from "@/demos/autosave-indicator/basic";
import { AvatarCropUploadBasic } from "@/demos/avatar-crop-upload/basic";
import { BillAllocationBasic } from "@/demos/bill-allocation/basic";
import { CalendarDatePickerBasic } from "@/demos/calendar-date-picker/basic";
import { CardFormatBasic } from "@/demos/card-format/basic";
import { CharacterLimitBasic } from "@/demos/character-limit/basic";
import { CheckboxInkBasic } from "@/demos/checkbox-ink/basic";
import { CheckboxRadioSwitchBasic } from "@/demos/checkbox-radio-switch/basic";
import { ChipMultiSelectBasic } from "@/demos/chip-multi-select/basic";
import { ColorSwatchPickerBasic } from "@/demos/color-swatch-picker/basic";
import { ConditionalContactBasic } from "@/demos/conditional-contact/basic";
import { ContactFormBasic } from "@/demos/contact-form/basic";
import { CurrencyInputTickBasic } from "@/demos/currency-input-tick/basic";
import { DetentDialBasic } from "@/demos/detent-dial/basic";
import { DrumTimePickerBasic } from "@/demos/drum-time-picker/basic";
import { DualThumbRangeBasic } from "@/demos/dual-thumb-range/basic";
import { EmailTypoFixBasic } from "@/demos/email-typo-fix/basic";
import { EmojiFeedbackSliderBasic } from "@/demos/emoji-feedback-slider/basic";
import { EmojiPickerBasic } from "@/demos/emoji-picker/basic";
import { EnvelopeAddressBasic } from "@/demos/envelope-address/basic";
import { ExpandingSearchBasic } from "@/demos/expanding-search/basic";
import { ExposureSliderBasic } from "@/demos/exposure-slider/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_02: ComponentDoc[] = [
  createUxDoc({
    slug: "autocomplete-combobox",
    pascal: "AutocompleteCombobox",
    title: "Airport autocomplete",
    summary: "机场名称自动补全输入框，输入时实时呈现灰色预测补全与高亮过滤下拉列表。",
    hint: "输入字母，用 Tab 补全或上下方向键与回车选择",
    category: "forms",
    Demo: AutocompleteComboboxBasic,
  }),
  createUxDoc({
    slug: "autogrow-textarea-counter",
    pascal: "AutogrowTextareaCounter",
    title: "Auto-growing reply box",
    summary: "随内容自动增高的多行回复框，右下角圆环与倒计时同步提示剩余字数并拦截超限发送。",
    hint: "输入较长回复，超过上限后发送按钮将锁定",
    category: "forms",
    Demo: AutogrowTextareaCounterBasic,
  }),
  createUxDoc({
    slug: "autosave-indicator",
    pascal: "AutosaveIndicator",
    title: "Cloud autosave indicator",
    summary: "实时追踪输入与网络状态的云端自动保存指示器，支持离线本地暂存与重连同步提示。",
    hint: "在文本框中输入内容，并切换下方开关模拟离线",
    category: "forms",
    Demo: AutosaveIndicatorBasic,
  }),
  createUxDoc({
    slug: "avatar-crop-upload",
    pascal: "AvatarCropUpload",
    title: "Avatar crop editor",
    summary: "支持拖拽取景、滚轮或滑块缩放与旋转的圆形头像裁剪编辑器，保存后飞入头像位。",
    hint: "拖拽图片调整位置，使用滑块或滚轮缩放后保存",
    category: "forms",
    Demo: AvatarCropUploadBasic,
  }),
  createUxDoc({
    slug: "bill-allocation",
    pascal: "BillAllocation",
    title: "Weighted bill split",
    summary: "按权重比例自动分摊总金额的账单拆分器，修改任一成员份额时所有人数额同步重算。",
    hint: "修改任意成员右侧的份额数值，查看分摊变化",
    category: "forms",
    Demo: BillAllocationBasic,
  }),
  createUxDoc({
    slug: "calendar-date-picker",
    pascal: "CalendarDatePicker",
    title: "Date picker",
    summary: "单月日历选择器，选中圆圈弹性跳跃至目标日期，切换月份左右滑动且自动禁用过去日期。",
    hint: "点击选择不同日期，用箭头切换月份或方向键移动",
    category: "forms",
    Demo: CalendarDatePickerBasic,
  }),
  createUxDoc({
    slug: "card-format",
    pascal: "CardFormat",
    title: "Card number formatter",
    summary: "银行卡号实时四位分组格式化输入框，输入数字时自动识别发卡组织并同步渲染卡面预览。",
    hint: "在卡号栏输入测试数字，观察分组与卡组织识别",
    category: "forms",
    Demo: CardFormatBasic,
  }),
  createUxDoc({
    slug: "character-limit",
    pascal: "CharacterLimit",
    title: "Character limit",
    summary: "限长四十字符的简介输入卡片，超限时圆环变红抖动、溢出文本标红并锁定保存按钮。",
    hint: "尝试输入超过四十个字符，观察警示与按钮锁定",
    category: "forms",
    Demo: CharacterLimitBasic,
  }),
  createUxDoc({
    slug: "checkbox-ink",
    pascal: "CheckboxInk",
    title: "To-do checklist",
    summary: "点击待办项后圆圈填色、手绘对勾并自左向右划出删除线，全部完成时顶部进度环变对勾。",
    hint: "逐个勾选待办任务，或聚焦后按空格键切换状态",
    category: "forms",
    Demo: CheckboxInkBasic,
  }),
  createUxDoc({
    slug: "checkbox-radio-switch",
    pascal: "CheckboxRadioSwitch",
    title: "Checkbox, radio and switch",
    summary: "经过细腻物理调校的复选框、单选框与滑动开关组合，按压拉伸与弹性回位手感流畅自然。",
    hint: "点击体验三种基础控件，也可用方向键与空格操作",
    category: "forms",
    Demo: CheckboxRadioSwitchBasic,
  }),
  createUxDoc({
    slug: "chip-multi-select",
    pascal: "ChipMultiSelect",
    title: "Interest chips multi-select",
    summary: "最多可选五项的兴趣标签多选器，选中时对勾滑出填色，超出上限则轻微摇头并闪烁提示。",
    hint: "点选多个兴趣标签，试试选满五个后再多点一个",
    category: "forms",
    Demo: ChipMultiSelectBasic,
  }),
  createUxDoc({
    slug: "color-swatch-picker",
    pascal: "ColorSwatchPicker",
    title: "Product color picker",
    summary: "选中色点后色彩自底向上注满随行杯并点亮背光，选中光环弹性滑动而颜色名称同步滚动。",
    hint: "点击下方彩色圆点或按方向键切换产品配色",
    category: "forms",
    Demo: ColorSwatchPickerBasic,
  }),
  createUxDoc({
    slug: "conditional-contact",
    pascal: "ConditionalContact",
    title: "Contact form that adapts to the request",
    summary: "按咨询类型动态变形的联系表单，切换主题时字段平滑重排并支持上传截图与字数进度环。",
    hint: "切换顶部咨询类型，填写内容并提交查看回执",
    category: "forms",
    Demo: ConditionalContactBasic,
  }),
  createUxDoc({
    slug: "contact-form",
    pascal: "ContactForm",
    title: "Contact form",
    summary: "提交后整张表单折叠为信封、合盖加盖爱心火漆印并振翅飞走的联系表单，留白显示已发送。",
    hint: "填写所有字段后点击发送，空字段提交会触发抖动",
    category: "forms",
    Demo: ContactFormBasic,
  }),
  createUxDoc({
    slug: "currency-input-tick",
    pascal: "CurrencyInputTick",
    title: "Money transfer amount",
    summary: "仅让变动数字从下方弹入并自动插入千分位的转账金额框，超额时整行变红抖动并锁定发送。",
    hint: "输入金额或点快捷筹码，试试输入超过余额的数字",
    category: "forms",
    Demo: CurrencyInputTickBasic,
  }),
  createUxDoc({
    slug: "detent-dial",
    pascal: "DetentDial",
    title: "Detent dial",
    summary: "仿音响物理旋钮打造的棘轮刻度盘，转动时逐格吸附点亮刻度并同步调节音量图标声波与读数。",
    hint: "按住旋钮左右转动，或使用方向键逐格微调读数",
    category: "forms",
    Demo: DetentDialBasic,
  }),
  createUxDoc({
    slug: "drum-time-picker",
    pascal: "DrumTimePicker",
    title: "Rolling drum time picker",
    summary: "三列圆柱滚轮选择器带来 3D 弧面透视滚动体验，松手自动吸附并实时更新剩余时长。",
    hint: "上下滚动各列滚轮，或聚焦后按方向键调节",
    category: "forms",
    Demo: DrumTimePickerBasic,
  }),
  createUxDoc({
    slug: "dual-thumb-range",
    pascal: "DualThumbRange",
    title: "Price histogram range filter",
    summary: "双滑块价格直方图筛选器，区间外柱条沉降变灰，区间内柱条高亮并滚动更新结果数。",
    hint: "拖动双端滑块缩小价格范围，也支持方向键",
    category: "forms",
    Demo: DualThumbRangeBasic,
  }),
  createUxDoc({
    slug: "email-typo-fix",
    pascal: "EmailTypoFix",
    title: "Email input that catches typos",
    summary: "输入符号即展开常见邮箱后缀快捷标签，出现拼写错误时弹出纠错建议并支持一键修正。",
    hint: "将邮箱拼错为 gmial.com 后点击修正建议",
    category: "forms",
    Demo: EmailTypoFixBasic,
  }),
  createUxDoc({
    slug: "emoji-feedback-slider",
    pascal: "EmojiFeedbackSlider",
    title: "Face-changing satisfaction slider",
    summary: "滑动调节满意度时表情、背景色调与文字同步渐变，提交后表情点头致谢并切换提示。",
    hint: "左右拖动滑块改变表情，再点击发送提交",
    category: "forms",
    Demo: EmojiFeedbackSliderBasic,
  }),
  createUxDoc({
    slug: "emoji-picker",
    pascal: "EmojiPicker",
    title: "Emoji picker",
    summary: "位于聊天气泡下方的紧凑表情选择器，支持分类搜索与悬停放大，选中后飞入气泡角标。",
    hint: "悬停并点选表情添加到气泡，可切换标签或搜索",
    category: "forms",
    Demo: EmojiPickerBasic,
  }),
  createUxDoc({
    slug: "envelope-address",
    pascal: "EnvelopeAddress",
    title: "Envelope address layout",
    summary: "直接在信封表面编辑收件人姓名与地址，排版字体实时原位更新，所见即所得。",
    hint: "点击信封上的姓名或地址直接进行编辑",
    category: "forms",
    Demo: EnvelopeAddressBasic,
  }),
  createUxDoc({
    slug: "expanding-search",
    pascal: "ExpandingSearch",
    title: "Expanding top-bar search",
    summary: "点击顶部放大镜后菜单退让并展开搜索框，下方呈现最近搜索且实时高亮匹配关键词。",
    hint: "点击放大镜输入关键词，支持方向键选择与关闭",
    category: "forms",
    Demo: ExpandingSearchBasic,
  }),
  createUxDoc({
    slug: "exposure-slider",
    pascal: "ExposureSlider",
    title: "Exposure slider",
    summary: "模拟相机曝光补偿刻度尺，横向拖拽伴随惯性与橡皮筋回弹并实时调节上方照片明暗。",
    hint: "左右拖拽或轻甩刻度尺，双击可快速归零",
    category: "forms",
    Demo: ExposureSliderBasic,
  }),
];
