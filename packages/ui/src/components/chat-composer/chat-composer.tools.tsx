import {
  FileText,
  Files,
  Folder,
  Goal,
  ListChecks,
  Paperclip,
  PencilLine,
  Video,
} from "lucide-react";
import { ComposerClaudeMark } from "./chat-composer.marks.js";
import { appChoices } from "./chat-composer.foot.js";
import type { ComposerChoice } from "./chat-composer.panel.js";
import type { ComposerState } from "./chat-composer.state.js";
import type { ComponentType } from "react";
import type { ChatAttachment } from "./chat-composer.types.js";

const tools: readonly [
  ChatAttachment,
  string,
  ComponentType<{ strokeWidth: number }>,
  string?,
  string?,
][] = [
  ["files", "文件和文件夹", Paperclip, undefined, "添加"],
  ["claude", "添加 Claude", ComposerClaudeMark],
  ["folder", "在文件夹中工作", Folder, "为当前对话选择文件夹"],
  ["goal", "目标", Goal, "设置持续执行的目标"],
  ["plan", "计划模式", ListChecks, "开启计划模式"],
  ["skill", "录制技能", Video],
  ["draw", "绘图", PencilLine, "绘制草图"],
  ["documents", "文档", Files, "创建和编辑文档", "插件"],
  ["pdf", "PDF", FileText, "阅读、创建和验证 PDF"],
];
export function toolChoices(state: ComposerState) {
  const choices: ComposerChoice[] = [];
  for (const [id, name, Icon, description, group] of tools) {
    if (id === "folder" && (!state.options.tray || !state.options.folders.length)) continue;
    choices.push({
      id,
      name,
      logo: <Icon strokeWidth={1.5} />,
      group,
      description: id === "plan" && state.plan ? "关闭计划模式" : description,
      checked: id === "plan" ? state.plan : undefined,
      choose: () => {
        state.attach(id);
        state.setMenu(id === "folder" ? "folder" : null);
        if (id === "plan") state.say(state.plan ? "计划模式已关闭" : "计划模式已开启");
      },
    });
  }
  if (!state.options.tray) choices.push(...appChoices(state));
  return choices;
}
