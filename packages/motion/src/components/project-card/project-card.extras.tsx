"use client";

import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { ProjectCardSurface } from "./project-card.types.js";
import { pcActionBtn, pcFooter } from "./project-card.variants.js";

export const ProjectFooter = ({
  hint,
  action,
  surface,
}: {
  hint: ReactNode;
  action?: { label: string; onClick: () => void };
  surface: ProjectCardSurface;
}) => (
  <div className={pcFooter}>
    <span className="min-w-0 truncate">{hint}</span>
    {action && (
      <button type="button" onClick={action.onClick} className={pcActionBtn}>
        <span>{action.label}</span>
        {surface === "classic" && <ArrowRight className="size-3" aria-hidden="true" />}
      </button>
    )}
  </div>
);
