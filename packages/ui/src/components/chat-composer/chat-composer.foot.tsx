import { ComposerFolderMark } from "./chat-composer.marks.js";
import { ComposerMenu } from "./chat-composer.menu.js";
import type { ComposerState } from "./chat-composer.state.js";

export function appChoices(state: ComposerState) {
  return state.options.apps.map((app, index) => ({
    ...app,
    group: index === 0 ? "应用" : undefined,
    checked: state.connected.includes(app.id),
    choose: () => state.toggleApp(app),
  }));
}
export function folderChoices(state: ComposerState) {
  return state.options.folders.map((name, index) => ({
    id: name,
    name,
    group: index === 0 ? "在文件夹中工作" : undefined,
    logo: <ComposerFolderMark />,
    checked: name === state.folder,
    choose: () => {
      state.pickFolder(name);
      state.setMenu(null);
    },
  }));
}
const folderLabel = (
  <>
    <span className="@max-[300px]:hidden">在文件夹中工作</span>
    <span className="hidden @max-[300px]:inline">文件夹</span>
  </>
);

export function ComposerFoot({ state }: { state: ComposerState }) {
  const { folders, apps } = state.options;
  const folder = state.folder ?? "在文件夹中工作";
  return (
    <div
      data-slot="composer-foot"
      className="flex h-[43px] min-w-0 items-center gap-2 px-[7px] text-[14.5px] leading-5 text-muted-foreground @max-[360px]:text-[13px]"
    >
      {folders.length > 0 && (
        <ComposerMenu
          state={state}
          kind="folder"
          label={folder}
          title={folder}
          choices={() => folderChoices(state)}
          className="h-8 px-[9px] text-inherit"
        >
          <ComposerFolderMark />
          <bdi className="truncate">{state.folder ?? folderLabel}</bdi>
        </ComposerMenu>
      )}
      {apps.length > 0 && (
        <ComposerMenu
          state={state}
          kind="apps"
          label="连接应用"
          choices={() => appChoices(state)}
          className="ml-auto h-8 shrink-0 gap-3 px-[9px] text-inherit @max-[300px]:gap-2 @max-[300px]:px-1"
        >
          <span>连接应用</span>
          <span
            aria-hidden
            className="flex items-center gap-[7px] empty:hidden @max-[230px]:hidden"
          >
            {apps.slice(0, 3).map(
              (app) =>
                app.logo && (
                  <span key={app.id} className="grid size-4 place-items-center [&>svg]:size-full">
                    {app.logo}
                  </span>
                ),
            )}
          </span>
        </ComposerMenu>
      )}
    </div>
  );
}
