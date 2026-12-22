"use client";

import React, { useState } from "react";
import { ChevronDown, Download, ExternalLink } from "lucide-react";

interface FeaturedProjectDetailsProps {
  title: string;
  description?: string | null;
  badge?: string | null;
  version?: string | null;
  category?: string | null;
  installInstructions?: string | null;
  gdriveUrl?: string | null;
}

export function FeaturedProjectDetails({
  title,
  description,
  badge,
  version,
  category,
  installInstructions,
  gdriveUrl,
}: FeaturedProjectDetailsProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="inline-flex flex-col gap-3 w-full sm:w-auto">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="crease-capsule inline-flex items-center gap-2 h-10 px-6 bg-[#1C1C1C] hover:bg-[#3A3A3A] border border-[#1C1C1C] text-[#F2EFE6] crease-caps text-[10px] transition-colors cursor-pointer"
        >
          <span>{open ? "Hide Details" : "Project Details"}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 stroke-[1.5] transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {open && (
        <div
          role="region"
          aria-label={`${title} details`}
          className="w-full border border-[#6A6A6A]/40 bg-[#F2EFE6] p-4 sm:p-5 space-y-3 text-left"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5C574C] border-b border-[#A8A8A8]/70 pb-2">
            {category && <span>{category}</span>}
            {version && <span>{version}</span>}
            {badge && <span>{badge}</span>}
          </div>

          {description && (
            <p className="text-xs sm:text-sm text-[#4B473E] leading-relaxed whitespace-pre-line">
              {description.replace(/[#*`_]/g, "").trim()}
            </p>
          )}

          {installInstructions && (
            <div className="border-t border-[#A8A8A8]/60 pt-2.5 space-y-1">
              <span className="crease-caps text-[9px] text-[#5C574C] block">
                Setup Notes
              </span>
              <p className="text-xs font-mono text-[#4B473E] leading-relaxed whitespace-pre-line">
                {installInstructions.replace(/[#*`_]/g, "").trim()}
              </p>
            </div>
          )}

          {gdriveUrl && (
            <div className="pt-1">
              <a
                href={gdriveUrl}
                target="_blank"
                rel="noreferrer"
                className="crease-capsule inline-flex items-center gap-2 border border-[#6A6A6A]/55 px-4 py-2 crease-caps text-[9px] text-[#242320] hover:border-[#1C1C1C] hover:bg-[#E7E2D4] transition-colors"
              >
                <Download className="w-3 h-3 stroke-[1.5]" aria-hidden="true" />
                <span>Download Package</span>
                <ExternalLink className="w-3 h-3 opacity-70" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
