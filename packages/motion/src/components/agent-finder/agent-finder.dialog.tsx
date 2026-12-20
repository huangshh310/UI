import { Dialog } from "@base-ui/react/dialog";
import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import type { RefObject } from "react";
import { FinderIcon } from "./agent-finder.art.js";
import { useFinderText } from "./agent-finder.context.js";
import { entryName, type FinderEntry } from "./agent-finder.model.js";
import { FileQuickLook, FinderPreview } from "./agent-finder.preview.js";
import { finderButton, finderFocus } from "./agent-finder.variants.js";

interface InspectorProps {
  entry: FinderEntry;
  quick: boolean;
  close: () => void;
  returnTo: RefObject<HTMLElement | null>;
}
export const FinderInspector = ({ entry, quick, close, returnTo }: InspectorProps) => {
  const { labels } = useFinderText();
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-(--ui-z-overlay) bg-foreground/20" />
        <Dialog.Popup
          finalFocus={returnTo}
          className={cn(
            "fixed top-1/2 left-1/2 z-(--ui-z-modal) box-border flex max-h-[85dvh] max-w-[94vw] -translate-1/2 flex-col overflow-hidden rounded-2xl border border-solid border-border bg-card font-sans text-xs text-card-foreground shadow-xl outline-none [&_*]:box-border",
            quick ? "w-[480px]" : "w-80",
          )}
        >
          <div className="flex min-h-11 shrink-0 items-center gap-2 border-0 border-b border-solid border-border px-3">
            <FinderIcon agent={entry.agent} file={entry.file} size={18} />
            <Dialog.Title className="m-0 flex-1 truncate text-sm font-medium">
              {entryName(entry)}
            </Dialog.Title>
            <Dialog.Close aria-label={labels.close} className={cn(finderButton, finderFocus)}>
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>
          {quick && entry.file ? (
            <FileQuickLook file={entry.file} />
          ) : (
            <div className="min-h-0 h-[400px]">
              <FinderPreview agent={entry.agent} file={entry.file} />
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
