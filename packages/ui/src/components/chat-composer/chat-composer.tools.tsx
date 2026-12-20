import { Folder, ListChecks } from "lucide-react";
import { appChoices } from "./chat-composer.foot.js";
import type { ComposerChoice } from "./chat-composer.panel.js";
import type { ComposerState } from "./chat-composer.state.js";

export function toolChoices(state: ComposerState): ComposerChoice[] {
  const { labels, options } = state;
  const choices: ComposerChoice[] = [];
  if (options.onAttach) {
    for (const tool of options.tools) {
      choices.push({
        id: tool.id,
        name: tool.name,
        logo: tool.logo,
        description: tool.description,
        group: tool.group,
        choose: () => {
          options.onAttach?.(tool.id);
          state.setMenu(null);
        },
      });
    }
  }
  if (options.tray && options.folders.length > 0) {
    choices.push({
      id: "folder",
      name: labels.folder,
      logo: <Folder strokeWidth={1.5} />,
      description: labels.folderDescription,
      choose: () => state.setMenu("folder"),
    });
  }
  choices.push({
    id: "plan",
    name: labels.plan,
    logo: <ListChecks strokeWidth={1.5} />,
    description: state.plan ? labels.planDisable : labels.planEnable,
    checked: state.plan,
    choose: () => {
      const next = !state.plan;
      state.setPlan(next);
      state.setMenu(null);
      state.say(next ? labels.planOn : labels.planOff);
    },
  });
  if (!options.tray && options.apps.length > 0) choices.push(...appChoices(state));
  return choices;
}
