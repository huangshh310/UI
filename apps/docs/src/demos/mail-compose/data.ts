import type { MailComposeData, MailContact, MailModel } from "@matt-ui/motion";

export const MAIL_SENDER: MailContact = {
  id: "lin-yue",
  name: "林悦",
  email: "lin.yue@studio.example",
};

export const MAIL_CONTACTS: readonly MailContact[] = [
  { id: "zhou-xu", name: "周叙", email: "zhou.xu@xinghe.example" },
  { id: "chen-qinghe", name: "陈清禾", email: "chen.qinghe@xinghe.example" },
  { id: "xu-jianing", name: "许嘉宁", email: "xu.jianing@xinghe.example" },
  { id: "tang-zhiyuan", name: "唐致远", email: "tang.zhiyuan@xinghe.example" },
  { id: "song-zhiwei", name: "宋知微", email: "song.zhiwei@xinghe.example" },
  { id: "gu-mingchuan", name: "顾明川", email: "gu.mingchuan@xinghe.example" },
  { id: "shen-qinglan", name: "沈清岚", email: "shen.qinglan@xinghe.example" },
];

export const MAIL_MODELS: readonly MailModel[] = [
  { id: "flagship", label: "旗舰写作模型" },
  { id: "balanced", label: "均衡写作模型" },
  { id: "fast", label: "轻量极速模型" },
];

export const MAIL_BASIC_DATA: MailComposeData = {
  from: MAIL_SENDER,
  to: [MAIL_CONTACTS[0]!, MAIL_CONTACTS[1]!],
  contacts: MAIL_CONTACTS,
  models: MAIL_MODELS,
  modelId: "flagship",
  subject: "简短引荐：下周方便约 15 分钟聊聊吗？",
  body: [
    ["您好，", { variable: "联系人名字", tone: "purple" }, "："],
    [],
    ["注意到 ", { variable: "客户企业名称", tone: "pink" }, " 近期上线了全新的智能体协作平台。"],
    [
      "方便下周约 15 分钟简短聊聊吗？可直接在这里挑个时间 ",
      { chip: "林悦 · 预约沟通", href: "https://calendar.studio.example/lin-yue" },
    ],
    [],
    ["祝工作顺利，"],
    ["林悦"],
  ],
};

export const MAIL_CLASSIC_DATA: MailComposeData = {
  from: MAIL_SENDER,
  to: MAIL_CONTACTS.slice(0, 5),
  contacts: MAIL_CONTACTS,
  models: MAIL_MODELS,
  modelId: "balanced",
  subject: "季度协作方案同步与演示预约",
  body: [
    ["您好，", { variable: "联系人名字", tone: "purple" }, "："],
    [],
    [
      "已为 ",
      { variable: "客户企业名称", tone: "pink" },
      " 整理好 ",
      { variable: "方案版本", tone: "blue" },
      " 的上线清单与联调排期。",
    ],
    [
      "若团队方便，可随时预约一场 20 分钟演示 ",
      { chip: "林悦 · 方案演示预约", href: "https://calendar.studio.example/lin-yue" },
    ],
    [],
    ["期待回复，"],
    ["林悦"],
  ],
};
