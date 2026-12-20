import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useRef, type ReactNode } from "react";
import { ComposerPanel, type ComposerChoice } from "./chat-composer.panel.js";
import type { ComposerState } from "./chat-composer.state.js";
import { chatButton, chatPanel } from "./chat-composer.variants.js";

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
export function ComposerMenu(props: ComposerPopupProps) {
  const { kind, state, title, busy, label, className, children } = props;
  const disabled = Boolean(state.options.disabled);
  const open = !disabled && state.menu === kind;
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (disabled) return;
        if (next && kind === "approval") state.request();
        state.setMenu((old) => (next ? kind : old === kind ? null : old));
      }}
    >
      <Popover.Trigger
        disabled={disabled}
        aria-label={label}
        title={title}
        aria-busy={busy || undefined}
        aria-haspopup={kind === "apps" || kind === "add" ? "menu" : "listbox"}
        className={cn(chatButton, className)}
        onKeyDown={(e) => {
          if (disabled) return;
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
