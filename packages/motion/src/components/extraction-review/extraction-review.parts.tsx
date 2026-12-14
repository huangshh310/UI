/**
 * ExtractionReview 的共享原子：模型像素标记与来源图标容器。
 */
import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { exrModelCells } from "./extraction-review.model.js";

export const ExrModelMark = ({ id }: { id: string }) => (
  <span data-exr-mark className="inline-grid shrink-0 place-self-center" aria-hidden="true">
    {exrModelCells(id).map((cell, index) =>
      cell.on ? (
        <i
          key={index}
          data-tone={cell.tone}
          data-exr-on=""
          style={{ animationDelay: `${cell.delay}ms` }}
        />
      ) : (
        <i key={index} data-tone={cell.tone} />
      ),
    )}
  </span>
);

export const ExrLogo = ({ logo, className }: { logo?: ReactNode; className: string }) => (
  <span className={className} aria-hidden="true">
    {logo ?? <FileText />}
  </span>
);
