/** 交互组件文档分片 03。 */
import { FieldStatesBasic } from "@/demos/field-states/basic";
import { FileDropUploadBasic } from "@/demos/file-drop-upload/basic";
import { FileUploadBasic } from "@/demos/file-upload/basic";
import { FloatingLabelFieldBasic } from "@/demos/floating-label-field/basic";
import { FormErrorJumpBasic } from "@/demos/form-error-jump/basic";
import { InlineEditFieldBasic } from "@/demos/inline-edit-field/basic";
import { MapPinDropBasic } from "@/demos/map-pin-drop/basic";
import { MentionCommentBasic } from "@/demos/mention-comment/basic";
import { MentionPickerBasic } from "@/demos/mention-picker/basic";
import { MorphingButtonFormBasic } from "@/demos/morphing-button-form/basic";
import { NewsletterSubscribeBasic } from "@/demos/newsletter-subscribe/basic";
import { OtpCodeInputBasic } from "@/demos/otp-code-input/basic";
import { PadlockToggleBasic } from "@/demos/padlock-toggle/basic";
import { PasswordStrengthBasic } from "@/demos/password-strength/basic";
import { PhoneCountryInputBasic } from "@/demos/phone-country-input/basic";
import { RadioCardGroupBasic } from "@/demos/radio-card-group/basic";
import { RangeDatePickerBasic } from "@/demos/range-date-picker/basic";
import { RangeSliderBubbleBasic } from "@/demos/range-slider-bubble/basic";
import { RecipeScaleBasic } from "@/demos/recipe-scale/basic";
import { RepeatFormBasic } from "@/demos/repeat-form/basic";
import { SearchAutocompleteBasic } from "@/demos/search-autocomplete/basic";
import { SearchableSelectBasic } from "@/demos/searchable-select/basic";
import { SelectListboxBasic } from "@/demos/select-listbox/basic";
import { SettingsSwitchListBasic } from "@/demos/settings-switch-list/basic";
import type { ComponentDoc } from "../registry.types";
import { createUxDoc } from "./create-ux-doc";

export const UX_DOCS_PART_03: ComponentDoc[] = [
  createUxDoc({
    slug: "field-states",
    pascal: "FieldStates",
    title: "Input states",
    summary: "单一邮箱输入框完整演绎聚焦发光、格式错误震动提示以及输入正确后打勾的交互反馈。",
    hint: "输入不完整邮箱并停顿观察报错，再补全格式",
    category: "forms",
    Demo: FieldStatesBasic,
  }),
  createUxDoc({
    slug: "file-drop-upload",
    pascal: "FileDropUpload",
    title: "Drag-and-drop upload",
    summary: "多文件拖拽上传区，拖入时虚线边框游动扩张，列表独立显示进度并支持失败任务重试。",
    hint: "拖入或点击选择文件，也可点击失败项的重试",
    category: "forms",
    Demo: FileDropUploadBasic,
  }),
  createUxDoc({
    slug: "file-upload",
    pascal: "FileUpload",
    title: "File upload",
    summary: "文件拖放上传区在文件落入后触发环形进度加载，上传完成后自动弹出绿色对勾反馈。",
    hint: "将文件拖入虚线区域，或点击区域选择文件",
    category: "forms",
    Demo: FileUploadBasic,
  }),
  createUxDoc({
    slug: "floating-label-field",
    pascal: "FloatingLabelField",
    title: "Notched floating label field",
    summary: "带缺口边框的浮动标签输入框，聚焦时标签升入边框缺口，校验失败震动并展开错误提示。",
    hint: "在邮箱框中输入内容，留存错误格式可看报错",
    category: "forms",
    Demo: FloatingLabelFieldBasic,
  }),
  createUxDoc({
    slug: "form-error-jump",
    pascal: "FormErrorJump",
    title: "Form validation that takes you to errors",
    summary: "提交表单后顶部汇总错误数量并自动滚动聚焦首个错项，点击摘要条目可直达对应输入框。",
    hint: "点击底部注册按钮触发校验，逐项修正错误项",
    category: "forms",
    Demo: FormErrorJumpBasic,
  }),
  createUxDoc({
    slug: "inline-edit-field",
    pascal: "InlineEditField",
    title: "Inline title editing",
    summary:
      "点击标题原位转为同字号输入框并展开底线，回车保存时扫过绿色高光并刷新编辑时间，Esc 取消。",
    hint: "点击标题或铅笔图标进入编辑，回车保存",
    category: "forms",
    Demo: InlineEditFieldBasic,
  }),
  createUxDoc({
    slug: "map-pin-drop",
    pascal: "MapPinDrop",
    title: "Bouncing map pin drop",
    summary:
      "在地图空位点击时图钉从天而降弹跳落定并扩散涟漪，底部卡片同步滑出该位置地址，再点拔除。",
    hint: "点击地图任意位置落下图钉，再次点击可移除",
    category: "forms",
    Demo: MapPinDropBasic,
  }),
  createUxDoc({
    slug: "mention-comment",
    pascal: "MentionComment",
    title: "Mention list that follows @",
    summary:
      "评论框输入 @ 时在光标处弹出成员列表并高亮匹配字母，选中后插入正文并更新下方通知头像。",
    hint: "输入 @ 与名字首字母，选择要提及的成员",
    category: "forms",
    Demo: MentionCommentBasic,
  }),
  createUxDoc({
    slug: "mention-picker",
    pascal: "MentionPicker",
    title: "Mention picker",
    summary: "输入 @ 即时弹出并过滤成员候选列表，选中后以弹性标签嵌入文本且支持按退格键整块删除。",
    hint: "输入 @ 与字母筛选成员，按回车键插入",
    category: "forms",
    Demo: MentionPickerBasic,
  }),
  createUxDoc({
    slug: "morphing-button-form",
    pascal: "MorphingButtonForm",
    title: "Button that morphs into a form",
    summary:
      "按钮点击后横向舒展为邮件订阅表单，提交时收缩为加载环并转为成功胶囊，格式有误会晃动提示。",
    hint: "点击按钮输入邮箱并发送，按 Esc 关闭",
    category: "forms",
    Demo: MorphingButtonFormBasic,
  }),
  createUxDoc({
    slug: "newsletter-subscribe",
    pascal: "NewsletterSubscribe",
    title: "Newsletter subscribe",
    summary: "邮件订阅表单支持格式校验与晃动纠错，订阅成功后按钮收缩为对勾并飞出带心形封口的信封。",
    hint: "输入邮箱点击订阅，点击对勾可重置状态",
    category: "forms",
    Demo: NewsletterSubscribeBasic,
  }),
  createUxDoc({
    slug: "otp-code-input",
    pascal: "OtpCodeInput",
    title: "6-digit code input",
    summary: "六位验证码输入框逐格弹出数字并自动跳格，填满后触发波浪校验，通过变绿失败则震动清空。",
    hint: "输入 482915 演示成功，其他数字演示失败",
    category: "forms",
    Demo: OtpCodeInputBasic,
  }),
  createUxDoc({
    slug: "padlock-toggle",
    pascal: "PadlockToggle",
    title: "Padlock toggle with lifting shackle",
    summary:
      "挂锁开关点击时锁孔旋转且锁梁弹起解锁，开启共享后依次展示可见成员头像并联动切换颜色说明。",
    hint: "点击挂锁图标切换文档公开共享或锁定",
    category: "forms",
    Demo: PadlockToggleBasic,
  }),
  createUxDoc({
    slug: "password-strength",
    pascal: "PasswordStrength",
    title: "Password strength meter",
    summary:
      "密码强度检测框随输入实时填充四段式红绿进度条并逐项点亮校验规则，支持点击图标切换明文。",
    hint: "增减密码字符或符号，点眼睛图标切显隐",
    category: "forms",
    Demo: PasswordStrengthBasic,
  }),
  createUxDoc({
    slug: "phone-country-input",
    pascal: "PhoneCountryInput",
    title: "Country-aware phone number input",
    summary:
      "支持国家区号搜索的手机号输入框，切换国家时旗帜与区号旋转更新，已输号码自动按当地格式重排。",
    hint: "输入数字后切换左侧国家区号看格式重排",
    category: "forms",
    Demo: PhoneCountryInputBasic,
  }),
  createUxDoc({
    slug: "radio-card-group",
    pascal: "RadioCardGroup",
    title: "Plan radio cards",
    summary:
      "方案单选卡片组在切换时选框平滑滑移且圆点弹出，仅当前选中卡片的价格以完整对比度清晰高亮呈现。",
    hint: "点击任意方案或聚焦后用上下方向键切换",
    category: "forms",
    Demo: RadioCardGroupBasic,
  }),
  createUxDoc({
    slug: "range-date-picker",
    pascal: "RangeDatePicker",
    title: "Date range calendar",
    summary:
      "日期区间日历在选定起止日前使色带随光标延伸，锁定后同步更新顶部双框并在切月时横向滑动切换。",
    hint: "点选入住日期后移动光标，再点选离店日期",
    category: "forms",
    Demo: RangeDatePickerBasic,
  }),
  createUxDoc({
    slug: "range-slider-bubble",
    pascal: "RangeSliderBubble",
    title: "Tilting value bubble slider",
    summary:
      "动态倾角气泡滑块在快速拖动时数值气泡随速度反向倾斜，停稳后弹性回正并联动更新进度条与刻度。",
    hint: "快速左右拖拽滑块，支持方向键与翻页键",
    category: "forms",
    Demo: RangeSliderBubbleBasic,
  }),
  createUxDoc({
    slug: "recipe-scale",
    pascal: "RecipeScale",
    title: "Recipe scaler",
    summary:
      "食谱份量换算卡片根据设定的用餐人数按等比例实时重算所有食材用量，方便快速调整烹饪备料清单。",
    hint: "点击加减按钮增减份数观察食材用量重算",
    category: "forms",
    Demo: RecipeScaleBasic,
  }),
  createUxDoc({
    slug: "repeat-form",
    pascal: "RepeatForm",
    title: "Companion entries",
    summary:
      "可动态增删的同行人信息重复表单组，点击添加按钮生成带序号的填写行，且每一行均可独立删除。",
    hint: "点击添加按钮新增行，点击叉号单独移除",
    category: "forms",
    Demo: RepeatFormBasic,
  }),
  createUxDoc({
    slug: "search-autocomplete",
    pascal: "SearchAutocomplete",
    title: "Search autocomplete",
    summary:
      "带快捷键提示的搜索自动补全框，键入关键词即弹出匹配字母加粗的联想列表，支持键盘上下选定与回车。",
    hint: "输入 desi 后用上下键与回车选择建议",
    category: "forms",
    Demo: SearchAutocompleteBasic,
  }),
  createUxDoc({
    slug: "searchable-select",
    pascal: "SearchableSelect",
    title: "Searchable assignee select",
    summary:
      "可搜索负责人下拉选择器在点击后弹性展开成员列表，输入姓名即时过滤并在选定后弹出对勾更新按钮。",
    hint: "点击选人或输入名字筛选，支持上下键回车",
    category: "forms",
    Demo: SearchableSelectBasic,
  }),
  createUxDoc({
    slug: "select-listbox",
    pascal: "SelectListbox",
    title: "Custom select listbox",
    summary: "点击展开自定义下拉选项列表，支持方向键平滑移动高亮与首字母快速跳转。",
    hint: "点击选项或用方向键选择",
    category: "forms",
    Demo: SelectListboxBasic,
  }),
  createUxDoc({
    slug: "settings-switch-list",
    pascal: "SettingsSwitchList",
    title: "Expanding notification settings",
    summary: "开启开关后在下方展开详细频率设置，点击全部关闭时条目从上至下依次复位。",
    hint: "开启通知选项或点击全部关闭",
    category: "forms",
    Demo: SettingsSwitchListBasic,
  }),
];
