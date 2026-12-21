"use client";

import { type DragEvent, type ReactNode, useRef, useState } from "react";
import { FanningDocumentsIcon } from "./dropzone.icons.js";
import type { DropzoneLabels } from "./dropzone.types.js";
import { dzDropArea, dzDropPadding } from "./dropzone.variants.js";

function useDragInteraction(interactive: boolean, onFilesDropped: (files: File[]) => void) {
  const dragDepthRef = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const onDragEnter = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!interactive) return;
    dragDepthRef.current += 1;
    setDragging(true);
  };
  const onDragLeave = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragging(false);
  };
  const onDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setDragging(false);
    if (interactive) onFilesDropped(Array.from(e.dataTransfer.files));
  };

  return { dragging, hovered, setHovered, onDragEnter, onDragLeave, onDrop };
}

function TriggerPrompt({
  dragging,
  hintText,
  labels,
}: {
  dragging: boolean;
  hintText: ReactNode;
  labels: DropzoneLabels;
}) {
  return (
    <>
      <p className="text-[13.5px] font-medium text-foreground">
        {dragging ? (
          labels.dropActive
        ) : (
          <>
            {labels.dropLead}{" "}
            <span className="text-trail-strong underline-offset-2 group-hover/zone:underline">
              {labels.browse}
            </span>
          </>
        )}
      </p>
      <p className="mt-1 text-[12px] text-muted-foreground">{hintText}</p>
    </>
  );
}

/** 顶部虚线/实线拖拽上传区按钮 */
export function DropzoneTrigger({
  interactive,
  reducedMotion,
  hintText,
  labels,
  onBrowseClick,
  onFilesDropped,
}: {
  interactive: boolean;
  reducedMotion: boolean;
  hintText: ReactNode;
  labels: DropzoneLabels;
  onBrowseClick: () => void;
  onFilesDropped: (files: File[]) => void;
}) {
  const drag = useDragInteraction(interactive, onFilesDropped);

  return (
    <div className={dzDropPadding}>
      <button
        type="button"
        data-slot="dropzone-trigger"
        data-dragging={drag.dragging || undefined}
        disabled={!interactive}
        onClick={() => interactive && onBrowseClick()}
        onMouseEnter={() => drag.setHovered(true)}
        onMouseLeave={() => drag.setHovered(false)}
        onDragEnter={drag.onDragEnter}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={drag.onDragLeave}
        onDrop={drag.onDrop}
        className={dzDropArea}
      >
        <FanningDocumentsIcon
          active={interactive && (drag.dragging || drag.hovered)}
          reducedMotion={reducedMotion}
        />
        <TriggerPrompt dragging={drag.dragging} hintText={hintText} labels={labels} />
      </button>
    </div>
  );
}
