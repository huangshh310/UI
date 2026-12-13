// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import {
  ArrowUp,
  Asterisk,
  Check,
  ChevronDown,
  CircleCheck,
  FileText,
  Files,
  Folder,
  Goal,
  Hand,
  Hexagon,
  ListChecks,
  LoaderCircle,
  Mic,
  Paperclip,
  PencilLine,
  Plus,
  ShieldAlert,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const chatComposerVariants =
  "@container relative isolate box-border w-full max-w-[680px] min-w-0 font-sans text-[16px] leading-6 font-normal text-card-foreground antialiased [&_*]:box-border [&_button]:touch-manipulation [&_svg]:block";
export const chatCard = "rounded-4xl shadow-xs ring-1 ring-foreground/15";
export const chatButton =
  "inline-flex h-[34px] min-w-0 cursor-pointer appearance-none items-center justify-center gap-[7px] rounded-lg border-0 bg-transparent p-0 font-sans text-[length:inherit] leading-[inherit] font-normal whitespace-nowrap outline-none motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) hover:bg-foreground/[.04] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:pointer-events-none data-[popup-open]:bg-foreground/[.04] data-[popup-open]:text-foreground [&_svg]:shrink-0 [&_svg]:stroke-[1.6]";
export const chatIconButton = "w-[34px] shrink-0 text-muted-foreground";
export const chatSendButton =
  "w-[34px] shrink-0 bg-foreground/95 text-background hover:bg-foreground hover:text-background disabled:bg-foreground/[.065] disabled:text-foreground/35";
export const chatPanel =
  "box-border max-h-(--available-height) max-w-(--available-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-xl bg-popover p-[5px] font-sans text-[16px] leading-6 text-popover-foreground shadow-lg ring-1 ring-border outline-none motion-safe:transition-[opacity,scale] motion-safe:duration-(--ui-duration-fast) data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:opacity-0 [&_*]:box-border";
export const chatOption =
  "flex min-h-[39px] w-full cursor-pointer appearance-none items-center gap-[11px] rounded-lg border-0 bg-transparent px-[10px] py-1 text-left font-sans text-[length:inherit] leading-5 font-normal text-inherit outline-none data-[highlighted]:bg-foreground/[.055]";
export const chatMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-composer-wave{0%,100%{transform:scaleY(.14)}50%{transform:scaleY(1)}}
@keyframes matt-composer-rise{from{opacity:0;transform:translateY(3px)}}
[data-slot=composer-voice] span{animation:matt-composer-wave calc(var(--ui-duration-slow)*2) var(--ui-ease-in-out) infinite}
[data-slot=composer-voice],[data-slot=composer-heard] b{animation:matt-composer-rise var(--ui-duration-normal) var(--ui-ease-out)}
}`;
export interface ChatComposerApp {
  id: string;
  name: string;
  logo?: ReactNode;
}
export interface ChatComposerModel extends ChatComposerApp {
  description?: string;
}
export type ChatApprovalMode = "ask" | "auto" | "full";
export type ChatAttachment =
  "files" | "claude" | "folder" | "goal" | "plan" | "skill" | "draw" | "documents" | "pdf";
export interface ChatComposerSendDetails {
  model: string;
  folder: string | null;
  apps: string[];
  source: "typed" | "voice";
  approval: ChatApprovalMode;
  plan: boolean;
}
export type ChatComposerProps = Omit<ComponentProps<"div">, "children"> & {
  placeholder?: string;
  models?: readonly ChatComposerModel[];
  loadMs?: number;
  dictation?: string;
  onSend?: (message: string, details: ChatComposerSendDetails) => void;
  onModelChange?: (model: ChatComposerModel) => void;
  onAttach?: (item: ChatAttachment) => void;
  approval?: ChatApprovalMode;
  onApprovalChange?: (mode: ChatApprovalMode) => void;
  onLearnMore?: () => void;
  onRequestApproval?: () => void;
  folders?: readonly string[];
  folder?: string | null;
  onFolderChange?: (folder: string | null) => void;
  apps?: readonly ChatComposerApp[];
  connectedApps?: readonly string[];
  onAppsChange?: (connected: string[]) => void;
  tray?: boolean;
  foot?: ReactNode;
};
const policies = {
  ask: {
    name: "请求批准",
    description: "编辑工作区外的文件或访问网络前，始终先询问。",
    Icon: Hand,
  },
  auto: { name: "代我批准", description: "仅在操作可能带来风险时询问。", Icon: CircleCheck },
  full: { name: "完全访问", description: "允许访问网络和计算机上的所有文件。", Icon: ShieldAlert },
};
function ApprovalHeader({ state }: { state: ComposerState }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="px-[10px] py-[5px] text-[14px] leading-5 text-muted-foreground">
      <div className="flex items-center justify-between gap-1">
        如何批准操作？
        <button
          type="button"
          className={cn(chatButton, "h-auto text-inherit hover:underline")}
          aria-expanded={state.options.onLearnMore ? undefined : expanded}
          onClick={state.options.onLearnMore ?? (() => setExpanded(!expanded))}
        >
          了解更多
        </button>
      </div>
      {expanded && (
        <p>发送消息时，助手会收到选中的审批策略。请仅对可信的工作区开放完全访问权限。</p>
      )}
    </div>
  );
}
function ComposerApproval({ state }: { state: ComposerState }) {
  const { name, Icon } = policies[state.approval];
  return (
    <ComposerMenu
      kind="approval"
      state={state}
      label={name}
      title={name}
      busy={state.busy}
      className={cn(
        "shrink-0 pr-3 pl-[10px] text-muted-foreground @max-[430px]:w-[34px] @max-[430px]:px-0",
        state.approval === "full" && "text-destructive",
      )}
      header={<ApprovalHeader state={state} />}
      choices={() =>
        Object.entries(policies).map(([id, policy]) => ({
          id,
          name: policy.name,
          description: policy.description,
          logo: (
            <policy.Icon
              className={id === "full" ? "text-destructive" : undefined}
              strokeWidth={1.5}
            />
          ),
          danger: id === "full",
          checked: state.approval === id,
          choose: () => {
            state.approve(id as keyof typeof policies);
            state.setMenu(null);
          },
        }))
      }
    >
      {state.busy ? (
        <LoaderCircle size={19} className="motion-safe:animate-spin" />
      ) : (
        <Icon size={19} />
      )}
      <span className="@max-[430px]:hidden">{name}</span>
    </ComposerMenu>
  );
}
function ComposerModel({ state }: { state: ComposerState }) {
  if (!state.model) return null;
  const name = state.model.name;
  return (
    <ComposerMenu
      kind="model"
      state={state}
      label={name}
      title={name}
      className="max-w-[48%] px-[9px] text-card-foreground @max-[300px]:gap-0 @max-[300px]:px-1"
      choices={() =>
        state.options.models.map((model) => ({
          ...model,
          checked: state.model?.id === model.id,
          choose: () => {
            state.pickModel(model);
            state.setMenu(null);
          },
        }))
      }
    >
      <bdi className="truncate">{name}</bdi>
      <ChevronDown
        size={16}
        className={cn("text-muted-foreground", state.menu === "model" && "rotate-180")}
      />
    </ComposerMenu>
  );
}
function ComposerActions({ state }: { state: ComposerState }) {
  return (
    <>
      <ComposerMenu
        kind="add"
        state={state}
        label="添加附件"
        className={chatIconButton}
        choices={() => toolChoices(state)}
      >
        <Plus size={20} />
      </ComposerMenu>
      <ComposerApproval state={state} />
      <span className="flex-1" />
      {state.recording ? (
        <ComposerVoice state={state} />
      ) : (
        <>
          <ComposerModel state={state} />
          <button
            type="button"
            aria-label="语音输入"
            onClick={state.record}
            className={cn(chatButton, chatIconButton)}
          >
            <Mic size={19} />
          </button>
          <button
            type="button"
            aria-label="发送消息"
            disabled={!state.canSend}
            onClick={state.send}
            className={cn(chatButton, chatSendButton, "ml-[2px]")}
          >
            <ArrowUp size={19} />
          </button>
        </>
      )}
    </>
  );
}
function appChoices(state: ComposerState) {
  return state.options.apps.map((app, index) => ({
    ...app,
    group: index === 0 ? "应用" : undefined,
    checked: state.connected.includes(app.id),
    choose: () => state.toggleApp(app),
  }));
}
function folderChoices(state: ComposerState) {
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

function ComposerFoot({ state }: { state: ComposerState }) {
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
function ComposerFolderMark() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" width="20" height="20" fill={blue}>
      <path d="M2.5 4.7A2.7 2.7 0 0 1 5.2 2H8l2.4 2.6h4.4a2.7 2.7 0 0 1 2.7 2.7v6h-15Z" />
      <path
        fill="oklch(from var(--ui-info,var(--primary)) 0.8 0.14 225)"
        d="M1.2 11.2Q.8 9 3 9h14q2.2 0 1.8 2.2l-.8 4q-.5 2.8-3.6 2.8H5.6q-3.1 0-3.6-2.8Z"
      />
    </svg>
  );
}
const red = "oklch(from var(--ui-destructive,var(--destructive)) 0.65 0.23 28)";
const blue = "oklch(from var(--ui-info,var(--primary)) 0.7 0.17 250)";
const green = "oklch(from var(--ui-success,var(--primary)) 0.7 0.15 155)";
const gold = "oklch(from var(--ui-warning,var(--primary)) 0.8 0.16 78)";
function MailMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      <path fill={blue} d="M0 5l4 3v10H1l-1-1Z" />
      <path fill={green} d="M16 8l4-3v12l-1 1h-3Z" />
      <path fill={red} d="M0 5q0-4 3-2l7 5.2L17 3q3-2 3 2v2l-10 7L0 7Z" />
      <path fill={gold} d="M16 3.8 17 3q3-2 3 2v2l-4 3Z" />
    </svg>
  );
}
function TeamMark() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      {[green, red, gold, blue].map((color, i) => (
        <g key={color} fill={color} transform={`rotate(${90 * i} 10 10)`}>
          <rect x="10.6" y="0.4" width="4" height="9" rx="2" />
          <path d="M15.6 9.4v-2a2 2 0 1 1 2 2Z" />
        </g>
      ))}
    </svg>
  );
}
function TaskMark() {
  return (
    <svg viewBox="0 0 20 20" fill="none" strokeWidth="4" aria-hidden>
      <path d="m3 8 7-5 7 5" stroke={red} />
      <path d="M2 12q8 10 16 0" stroke="var(--ui-primary,var(--primary))" />
    </svg>
  );
}
const claudeMark = <Asterisk size={20} strokeWidth={3} style={{ color: red }} />;
const gptMark = <Hexagon size={19} />;
export const defaultModels: readonly ChatComposerModel[] = [
  { id: "auto", name: "Auto", logo: <Sparkles size={18} /> },
  { id: "fable", name: "Claude Fable 5.1", logo: claudeMark },
  { id: "opus", name: "Claude Opus 5.5", logo: claudeMark },
  { id: "sonnet", name: "Claude Sonnet 5.5", logo: claudeMark },
  { id: "haiku", name: "Claude Haiku 5.5", logo: claudeMark },
  { id: "gpt5", name: "GPT-5", logo: gptMark },
  { id: "gpt5-mini", name: "GPT-5 mini", logo: gptMark },
];
export const defaultApps: readonly ChatComposerApp[] = [
  { id: "gmail", name: "Gmail", logo: <MailMark /> },
  { id: "slack", name: "Slack", logo: <TeamMark /> },
  { id: "clickup", name: "ClickUp", logo: <TaskMark /> },
];
interface ComposerPopupProps {
  state: ComposerState;
  kind: NonNullable<ComposerState["menu"]>;
  label: string;
  className: string;
  title?: string;
  children: ReactNode;
  choices: () => ComposerChoice[];
  header?: ReactNode;
  busy?: boolean;
}
function ComposerPopupBody(props: ComposerPopupProps) {
  const { kind, label, header, choices } = props;
  const focus = useRef<HTMLDivElement>(null);
  const wide = kind === "add";
  const approval = kind === "approval";
  const align = kind === "model" || kind === "apps" ? "end" : "start";
  return (
    <Popover.Portal>
      <Popover.Positioner
        className="z-(--ui-z-popover)"
        anchor={wide ? props.state.anchor : undefined}
        side="top"
        align={align}
        sideOffset={wide ? 7 : 1}
        collisionPadding={8}
      >
        <Popover.Popup
          data-slot="composer-menu"
          aria-label={label}
          initialFocus={focus}
          className={cn(
            chatPanel,
            wide
              ? "@container w-(--anchor-width) max-h-[min(360px,var(--available-height))] rounded-4xl"
              : "max-h-[min(247px,var(--available-height))]",
            approval && "w-[568px]",
            !wide && !approval && "w-[316px]",
          )}
        >
          {header}
          <ComposerPanel
            label={label}
            focusRef={focus}
            choices={choices()}
            stacked={approval}
            menu={wide || kind === "apps"}
          />
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
function ComposerMenu(props: ComposerPopupProps) {
  const { kind, state, title, busy, label, className, children } = props;
  const open = state.menu === kind;
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next && kind === "approval") state.request();
        state.setMenu((old) => (next ? kind : old === kind ? null : old));
      }}
    >
      <Popover.Trigger
        aria-label={label}
        title={title}
        aria-busy={busy || undefined}
        aria-haspopup={kind === "apps" || kind === "add" ? "menu" : "listbox"}
        className={cn(chatButton, className)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (kind === "approval") state.request();
            state.setMenu(kind);
          }
        }}
      >
        {children}
      </Popover.Trigger>
      <ComposerPopupBody {...props} />
    </Popover.Root>
  );
}
interface ComposerChoice {
  id: string;
  name: string;
  logo?: ReactNode;
  description?: string;
  group?: string;
  checked?: boolean;
  danger?: boolean;
  choose: () => void;
}
interface ComposerListProps {
  label: string;
  choices: readonly ComposerChoice[];
  menu: boolean;
  focusRef: RefObject<HTMLDivElement | null>;
  stacked: boolean;
}
function OptionFace({ choice, stacked }: { choice: ComposerChoice; stacked: boolean }) {
  return (
    <>
      {choice.logo && (
        <span
          aria-hidden
          className="grid size-5 shrink-0 place-items-center text-muted-foreground [&>svg]:size-full"
        >
          {choice.logo}
        </span>
      )}
      <span
        className={cn(
          "flex min-w-0 flex-1 gap-x-3",
          stacked
            ? "flex-col gap-0.5"
            : "items-center @max-[360px]:flex-col @max-[360px]:items-stretch",
        )}
      >
        <bdi className={cn("min-w-0 truncate", choice.danger && "text-destructive")}>
          {choice.name}
        </bdi>
        {choice.description && (
          <span
            className={cn(
              "min-w-0 text-[14px] leading-5 text-muted-foreground",
              !stacked && "truncate @max-[360px]:whitespace-normal",
            )}
          >
            {choice.description}
          </span>
        )}
      </span>
      {choice.checked && <Check aria-hidden size={17} className="shrink-0" />}
    </>
  );
}
function ComposerRow({
  choice,
  menu,
  stacked,
  active,
  id,
  hover,
}: {
  choice: ComposerChoice;
  menu: boolean;
  stacked: boolean;
  active: boolean;
  id: string;
  hover: () => void;
}) {
  return (
    <>
      {choice.group && (
        <div
          aria-hidden
          className="px-[10px] pt-1.5 pb-1 text-[14px] leading-5 text-muted-foreground"
        >
          {choice.group}
        </div>
      )}
      <button
        type="button"
        id={id}
        tabIndex={-1}
        title={choice.name}
        role={menu ? (choice.checked === undefined ? "menuitem" : "menuitemcheckbox") : "option"}
        aria-selected={menu ? undefined : !!choice.checked}
        aria-checked={menu ? choice.checked : undefined}
        data-highlighted={active ? "" : undefined}
        className={cn(chatOption, stacked && "min-h-[58px] items-start py-2")}
        onPointerMove={hover}
        onMouseDown={(e) => e.preventDefault()}
        onClick={choice.choose}
      >
        <OptionFace choice={choice} stacked={stacked} />
      </button>
    </>
  );
}
function nextChoice(key: string, current: number, count: number) {
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "ArrowDown":
      return (current + 1) % count;
    case "ArrowUp":
      return (current + count - 1) % count;
  }
}
function ComposerPanel({ label, choices, menu, focusRef, stacked }: ComposerListProps) {
  const uid = useId();
  const [cursor, setCursor] = useState(() =>
    menu
      ? 0
      : Math.max(
          0,
          choices.findIndex((c) => c.checked),
        ),
  );
  const active = Math.min(cursor, choices.length - 1);
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choices[active]?.choose();
      return;
    }
    const next = nextChoice(e.key, active, choices.length);
    if (next === undefined) return;
    e.preventDefault();
    setCursor(next);
    document.getElementById(`${uid}-${next}`)?.scrollIntoView?.({ block: "nearest" });
  }
  const list = {
    ref: focusRef,
    tabIndex: -1,
    "aria-label": label,
    "aria-activedescendant": `${uid}-${active}`,
    onKeyDown: navigate,
    className: "outline-none",
  };
  const rows = choices.map((choice, i) => (
    <ComposerRow
      key={choice.id}
      choice={choice}
      menu={menu}
      stacked={stacked}
      active={i === active}
      id={`${uid}-${i}`}
      hover={() => setCursor(i)}
    />
  ));
  return (
    <div role={menu ? "menu" : "listbox"} {...list}>
      {rows}
    </div>
  );
}
type ComposerMenuKind = "model" | "approval" | "apps" | "folder" | "add" | null;
type ComposerOptions = ChatComposerProps &
  Required<
    Pick<
      ChatComposerProps,
      "models" | "apps" | "folders" | "dictation" | "loadMs" | "tray" | "approval"
    >
  >;
function useDraft(dictation: string) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const [voice, setVoice] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const words = useMemo(
    () => dictation.match(/[\p{Script=Han}]|[^\p{Script=Han}\s]+\s*|\s+/gu) ?? [],
    [dictation],
  );
  const recording = progress !== null;
  useEffect(() => {
    if (progress === null || progress >= words.length) return;
    const timer = window.setTimeout(() => setProgress(progress + 1), 260);
    return () => window.clearTimeout(timer);
  }, [progress, words.length]);
  const tokens = recording ? words.slice(0, progress) : [];
  const heard = tokens.join("");
  function finish(apply: boolean) {
    if (apply && heard) {
      setMessage(message ? `${message} ${heard}` : heard);
      setVoice(true);
    }
    setProgress(null);
    field.current?.focus();
  }
  function edit(value: string) {
    setMessage(value);
    if (!value) setVoice(false);
  }
  function record() {
    setProgress(1);
    field.current?.focus();
  }
  return { message, edit, voice, field, recording, heard, tokens, record, finish };
}
function usePermissions(options: ComposerOptions) {
  const [approval, setApproval] = useState<ChatApprovalMode>(options.approval);
  const [busy, setBusy] = useState(false);
  const [plan, setPlan] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setBusy(false), options.loadMs);
    return () => window.clearTimeout(timer);
  }, [busy, options.loadMs]);
  function request() {
    if (!options.onRequestApproval || busy) return;
    setBusy(true);
    options.onRequestApproval();
  }
  function approve(next: ChatApprovalMode) {
    setApproval(next);
    options.onApprovalChange?.(next);
  }
  function attach(item: ChatAttachment) {
    if (item === "plan") setPlan((previous) => !previous);
    options.onAttach?.(item);
  }
  return { approval, approve, plan, attach, busy, request };
}
function useChoices(options: ComposerOptions) {
  const [modelId, setModelId] = useState(options.models[0]?.id);
  const model = options.models.find((m) => m.id === modelId) ?? options.models[0];
  const [folder, setFolder] = useState(options.folder ?? null);
  const [ids, setIds] = useState<readonly string[]>(options.connectedApps ?? ["gmail"]);
  const connected = ids.filter((id) => options.apps.some((app) => app.id === id));
  const [notice, say] = useState("");
  function pickModel(next: ComposerOptions["models"][number]) {
    setModelId(next.id);
    options.onModelChange?.(next);
    say(`已选择 ${next.name}`);
  }
  function pickFolder(name: string) {
    const next = folder === name ? null : name;
    setFolder(next);
    options.onFolderChange?.(next);
    say(next ? `已选择 ${next}` : "已离开文件夹");
  }
  function toggleApp(app: ComposerOptions["apps"][number]) {
    const removing = connected.includes(app.id);
    const next = removing ? connected.filter((id) => id !== app.id) : [...connected, app.id];
    setIds(next);
    options.onAppsChange?.(next);
    say(`${removing ? "已断开" : "已连接"} ${app.name}`);
  }
  return { model, folder, connected, pickModel, pickFolder, toggleApp, notice, say };
}
function useComposerState(options: ComposerOptions) {
  const anchor = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<ComposerMenuKind>(null);
  const draft = useDraft(options.dictation);
  useEffect(() => {
    if (!draft.recording || menu) return;
    const element = anchor.current!;
    function cancel(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      draft.finish(false);
    }
    element.addEventListener("keydown", cancel);
    return () => element.removeEventListener("keydown", cancel);
  }, [draft, menu]);
  const settings = useChoices(options);
  const permissions = usePermissions(options);
  const text = draft.message.trim();
  function send() {
    if (!text || draft.recording) return;
    options.onSend?.(text, {
      model: settings.model?.id ?? "",
      folder: settings.folder,
      apps: settings.connected,
      approval: permissions.approval,
      plan: permissions.plan,
      source: draft.voice ? "voice" : "typed",
    });
    draft.edit("");
    settings.say("已发送消息");
    draft.field.current?.focus();
  }
  return {
    options,
    anchor,
    menu,
    setMenu,
    ...draft,
    ...settings,
    ...permissions,
    send,
    canSend: !!text && !draft.recording,
  };
}
type ComposerState = ReturnType<typeof useComposerState>;
const tools: readonly [ChatAttachment, string, typeof Folder, string?, string?][] = [
  ["files", "文件和文件夹", Paperclip, undefined, "添加"],
  ["claude", "添加 Claude", Asterisk],
  ["folder", "在文件夹中工作", Folder, "为当前对话选择文件夹"],
  ["goal", "目标", Goal, "设置持续执行的目标"],
  ["plan", "计划模式", ListChecks, "开启计划模式"],
  ["skill", "录制技能", Video],
  ["draw", "绘图", PencilLine, "绘制草图"],
  ["documents", "文档", Files, "创建和编辑文档", "插件"],
  ["pdf", "PDF", FileText, "阅读、创建和验证 PDF"],
];
function toolChoices(state: ComposerState) {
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
const bars = Array.from({ length: 16 }, (_, i) => (
  <span
    key={i}
    className="w-[2.5px] shrink-0 rounded-full bg-current"
    style={{
      height: 3 + Math.round(17 * Math.abs(Math.sin(i * 0.43) * Math.cos(i * 1.9))),
      animationDelay: `calc(var(--ui-duration-slow) * ${-i / 8})`,
    }}
  />
));
function ComposerVoice({ state }: { state: ComposerState }) {
  return (
    <>
      <span
        aria-hidden
        data-slot="composer-voice"
        className="mx-[6px] flex h-7 min-w-0 items-center justify-end gap-[3.5px] overflow-hidden text-[oklch(from_var(--ui-info,var(--primary))_0.62_0.16_250)]"
      >
        {bars}
      </span>
      <button
        type="button"
        aria-label="放弃录音"
        className={cn(chatButton, chatIconButton, "ring-1 ring-border")}
        onClick={() => state.finish(false)}
      >
        <X size={19} />
      </button>
      <button
        type="button"
        aria-label="使用录音"
        className={cn(chatButton, chatSendButton, "ml-[2px]")}
        onClick={() => state.finish(true)}
      >
        <Check size={19} />
      </button>
    </>
  );
}
function ComposerHeard({ state }: { state: ComposerState }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    el.scrollTop = el.scrollHeight;
  });
  return (
    <div
      ref={box}
      aria-hidden
      dir="auto"
      data-slot="composer-heard"
      className="pointer-events-none absolute inset-0 overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]"
    >
      {state.message && `${state.message} `}
      {state.tokens.map((word, i) => (
        <b className="inline-block max-w-full font-normal text-muted-foreground" key={i}>
          {word}
        </b>
      ))}
    </div>
  );
}
function ComposerField({
  state,
  placeholder,
  id,
}: {
  state: ComposerState;
  placeholder: string;
  id: string;
}) {
  const { field, recording, message, heard } = state;
  const value = recording ? [message, heard].filter(Boolean).join(" ") : message;
  return (
    <div
      data-slot="composer-field"
      className="relative mx-[5px] grid min-h-[49px] text-[16px] leading-[24px]"
    >
      <div
        aria-hidden
        dir="auto"
        className="invisible col-start-1 row-start-1 max-h-40 overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]"
      >
        {value}
        {"\u200b"}
      </div>
      <textarea
        id={id}
        ref={field}
        rows={1}
        data-slot="composer-message"
        aria-label="消息"
        placeholder={recording ? "" : placeholder}
        dir="auto"
        readOnly={recording}
        value={value}
        onChange={(e) => state.edit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || recording) return;
          e.preventDefault();
          state.send();
        }}
        className={cn(
          "absolute inset-0 m-0 block h-full w-full resize-none appearance-none overflow-y-auto rounded-none border-0 bg-transparent p-0 font-sans text-[length:inherit] leading-[inherit] text-card-foreground shadow-none outline-none placeholder:text-muted-foreground",
          recording && "overflow-hidden text-transparent caret-transparent",
        )}
      />
      {recording && <ComposerHeard state={state} />}
    </div>
  );
}
function ComposerWrite({ state, placeholder }: { state: ComposerState; placeholder: string }) {
  const id = useId();
  const { anchor } = state;
  return (
    <div
      ref={anchor}
      data-slot="composer-write"
      className="relative rounded-4xl bg-card px-[12px] pt-[17px] pb-[12px] shadow-xs has-[textarea:focus-visible]:ring-1 has-[textarea:focus-visible]:ring-ring"
    >
      <label htmlFor={id} className="absolute inset-0 cursor-text rounded-[inherit]">
        <span className="sr-only">消息</span>
      </label>
      <ComposerField state={state} placeholder={placeholder} id={id} />
      <div
        data-slot="composer-tools"
        className="pointer-events-none relative mt-[17px] flex min-w-0 items-center gap-[5px] @max-[340px]:text-[14px] [&_button:enabled]:pointer-events-auto"
      >
        <ComposerActions state={state} />
      </div>
    </div>
  );
}
export const defaultFolders: readonly string[] = [
  "Q3 Campaign",
  "Brand assets",
  "Hiring",
  "Research",
];
const defaultDictation = "Draft a short update for the team about this week's progress";

function composerProps({
  className,
  placeholder = "Start by typing...",
  models = defaultModels,
  apps = defaultApps,
  folders = defaultFolders,
  dictation = defaultDictation,
  loadMs = 1300,
  approval = "ask",
  tray = true,
  foot,
  folder,
  connectedApps,
  onAttach,
  onRequestApproval,
  onApprovalChange,
  onLearnMore,
  onModelChange,
  onAppsChange,
  onFolderChange,
  onSend,
  ...rest
}: ChatComposerProps) {
  return {
    className,
    placeholder,
    foot,
    rest,
    options: {
      models,
      apps,
      folders,
      dictation,
      loadMs,
      approval,
      tray,
      folder,
      connectedApps,
      onAttach,
      onRequestApproval,
      onApprovalChange,
      onLearnMore,
      onModelChange,
      onAppsChange,
      onFolderChange,
      onSend,
    },
  };
}
export function ChatComposer(props: ChatComposerProps) {
  const { className, placeholder, foot, rest, options } = composerProps(props);
  const showTray = options.tray && (options.apps.length > 0 || options.folders.length > 0);
  const state = useComposerState(options);
  return (
    <div
      {...rest}
      data-slot="chat-composer"
      data-recording={state.recording || undefined}
      className={cn(
        chatComposerVariants,
        chatCard,
        "bg-[color-mix(in_srgb,var(--ui-card,var(--card))_96%,var(--ui-foreground,var(--foreground)))] dark:bg-background",
        className,
      )}
    >
      <style>{chatMotion}</style>
      <span aria-live="polite" className="sr-only">
        {state.recording ? "正在听写" : state.notice}
      </span>
      <ComposerWrite state={state} placeholder={placeholder} />
      {showTray && <ComposerFoot state={state} />}
      {foot}
    </div>
  );
}
