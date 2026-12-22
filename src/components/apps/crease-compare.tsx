"use client";

import React, { useId, useState } from "react";
import { FlipVertical2, Lock, Unlock } from "lucide-react";
import { cn } from "@/lib/utils";

type PresetId = "flat" | "curving" | "stable" | "buckled" | "reversed";

interface Preset {
  id: PresetId;
  label: string;
  bend: number;
  inverted: boolean;
  note: string;
}

const PRESETS: Preset[] = [
  { id: "flat", label: "Flat", bend: 0, inverted: false, note: "Sheet at rest" },
  { id: "curving", label: "Curving", bend: 52, inverted: false, note: "Single sweep" },
  { id: "stable", label: "Stable", bend: 24, inverted: false, note: "Settled crease" },
  { id: "buckled", label: "Buckled", bend: 86, inverted: false, note: "Overfolded" },
  { id: "reversed", label: "Reversed", bend: 58, inverted: true, note: "Fold inverted" },
];

interface CreaseCompareProps {
  title: string;
  category?: string | null;
  plate?: string;
}

export function CreaseCompare({ title, category, plate = "01" }: CreaseCompareProps) {
  const [preset, setPreset] = useState<PresetId | null>("curving");
  const [bend, setBend] = useState(52);
  const [inverted, setInverted] = useState(false);
  const [locked, setLocked] = useState(false);
  const uid = useId().replace(/:/g, "");
  const readoutId = `crease-readout-${uid}`;
  const controlsId = `crease-controls-${uid}`;

  const activePreset = PRESETS.find((p) => p.id === preset);
  const direction = inverted ? -1 : 1;
  const t = bend / 100;

  const planCurve = 44 * t * direction;
  const sectionPeak = 54 * t * direction;
  const sectionApexY = 96 - 0.75 * sectionPeak;
  const planShade = `M 110 14 C ${110 + planCurve} 50, ${110 - planCurve} 100, 110 136 L 186 136 L 186 14 Z`;
  const sectionSheet = `M 28 96 C 72 ${96 - sectionPeak}, 148 ${96 - sectionPeak}, 192 96`;
  const sectionShade = `${sectionSheet} L 192 96 L 28 96 Z`;

  function choosePreset(next: Preset) {
    if (locked) return;
    setPreset(next.id);
    setBend(next.bend);
    setInverted(next.inverted);
  }

  function handleBend(value: number) {
    if (locked) return;
    setPreset(null);
    setBend(value);
  }

  function toggleInvert() {
    if (locked) return;
    setPreset(null);
    setInverted((v) => !v);
  }

  const stateLabel = activePreset ? activePreset.label : "Free bend";
  const stateNote = activePreset ? activePreset.note : "Adjusted by hand";

  return (
    <section
      aria-labelledby={`crease-title-${uid}`}
      className="border-t border-[#6A6A6A]/35 pt-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="crease-caps text-[9px] text-[#5C574C]">
              Crease compare
            </span>
            <span aria-hidden="true" className="h-px w-8 bg-[#A8A8A8]" />
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#5C574C]">
              Fig. {plate}.a
            </span>
          </div>
          <h3
            id={`crease-title-${uid}`}
            className="crease-note text-[13px] leading-snug text-[#403C34]"
          >
            {title}
            {category ? ` — ${category}` : ""}
          </h3>
        </div>

        <p
          id={readoutId}
          aria-live="polite"
          className="font-mono text-[10px] uppercase tracking-[0.13em] text-[#5C574C]"
        >
          {stateLabel} · bend {bend} · {inverted ? "inverted" : "upright"} ·{" "}
          {locked ? "locked" : "open"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <figure className="border border-[#6A6A6A]/35 bg-[#F2EFE6] p-2.5 sm:p-3">
          <svg
            viewBox="0 0 220 150"
            role="img"
            aria-label={`Plan view of the ${stateLabel.toLowerCase()} crease at bend ${bend}, ${inverted ? "inverted" : "upright"}.`}
            className="h-auto w-full"
          >
            <path
              d="M 40 28 A 90 90 0 0 1 180 28"
              className="crease-arc"
              strokeOpacity="0.45"
            />
            <rect
              x="34"
              y="14"
              width="152"
              height="122"
              fill="#FBFAF6"
              stroke="#6A6A6A"
              strokeWidth="1"
            />
            <path d={planShade} fill="rgba(28,28,28,0.055)" />
            <path
              d={`M 110 14 C ${110 + planCurve} 50, ${110 - planCurve} 100, 110 136`}
              fill="none"
              stroke="#1C1C1C"
              strokeWidth="1.6"
            />
            <path d="M 34 14 L 34 26 M 34 14 L 46 14" stroke="#6A6A6A" strokeWidth="1" />
            <path d="M 186 14 L 186 26 M 186 14 L 174 14" stroke="#6A6A6A" strokeWidth="1" />
            <path d="M 34 136 L 34 124 M 34 136 L 46 136" stroke="#6A6A6A" strokeWidth="1" />
            <path d="M 186 136 L 186 124 M 186 136 L 174 136" stroke="#6A6A6A" strokeWidth="1" />
            <circle cx="110" cy="14" r="2.4" fill="#1C1C1C" />
            <circle cx="110" cy="136" r="2.4" fill="#1C1C1C" />
            <text x="118" y="22" className="fill-[#5C574C] text-[13px] sm:text-[9px]" fontStyle="italic" fontFamily="Georgia, serif">
              a
            </text>
            <text x="118" y="134" className="fill-[#5C574C] text-[13px] sm:text-[9px]" fontStyle="italic" fontFamily="Georgia, serif">
              a′
            </text>
          </svg>
          <figcaption className="crease-note mt-1.5 text-center text-[11px]">
            Plan
          </figcaption>
        </figure>

        <figure className="border border-[#6A6A6A]/35 bg-[#F2EFE6] p-2.5 sm:p-3">
          <svg
            viewBox="0 0 220 150"
            role="img"
            aria-label={`Section view of the ${stateLabel.toLowerCase()} crease at bend ${bend}, ${inverted ? "inverted" : "upright"}.`}
            className="h-auto w-full"
          >
            <path d="M 24 96 L 196 96" stroke="#A8A8A8" strokeWidth="1" strokeDasharray="3 4" />
            <path d={sectionShade} fill="rgba(28,28,28,0.055)" />
            <path d={sectionSheet} fill="none" stroke="#1C1C1C" strokeWidth="2" />
            <path d="M 24 96 L 24 88 M 192 96 L 192 88" stroke="#6A6A6A" strokeWidth="1" />
            <circle cx="110" cy={sectionApexY} r="2.6" fill="#1C1C1C" />
            <path
              d={`M 110 96 L 110 ${sectionApexY}`}
              stroke="#6A6A6A"
              strokeWidth="0.8"
              strokeDasharray="2 3"
            />
            <text x="118" y={sectionApexY - 4} className="fill-[#5C574C] text-[13px] sm:text-[9px]" fontStyle="italic" fontFamily="Georgia, serif">
              hinge
            </text>
            <text x="28" y="118" className="fill-[#5C574C] text-[13px] sm:text-[9px]" fontFamily="Georgia, serif">
              section A–A
            </text>
          </svg>
          <figcaption className="crease-note mt-1.5 text-center text-[11px]">
            Section
          </figcaption>
        </figure>
      </div>

      <div
        id={controlsId}
        role="group"
        aria-label="Crease compare controls"
        className="space-y-3"
      >
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const isActive = preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => choosePreset(p)}
                disabled={locked}
                aria-pressed={isActive}
                className={cn(
                  "crease-capsule border px-3 py-1.5 text-[9px] transition-colors",
                  "disabled:cursor-not-allowed disabled:opacity-40",
                  isActive
                    ? "border-[#1C1C1C] bg-[#1C1C1C] text-[#F2EFE6]"
                    : "border-[#6A6A6A]/50 bg-transparent text-[#4B473E] hover:border-[#1C1C1C] hover:text-[#242320]"
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor={`crease-bend-${uid}`}
            className="crease-caps shrink-0 text-[9px] text-[#5C574C]"
          >
            Bend
          </label>
          <input
            id={`crease-bend-${uid}`}
            type="range"
            min={0}
            max={100}
            step={1}
            value={bend}
            disabled={locked}
            onChange={(e) => handleBend(Number(e.target.value))}
            aria-valuetext={`${bend} of 100`}
            className="crease-range"
          />
          <span className="w-9 shrink-0 text-right font-mono text-[10px] text-[#242320]">
            {String(bend).padStart(2, "0")}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={toggleInvert}
              disabled={locked}
              aria-pressed={inverted}
              className={cn(
                "crease-capsule inline-flex items-center gap-1.5 border px-3 py-1.5 text-[9px] transition-colors",
                "crease-caps disabled:cursor-not-allowed disabled:opacity-40",
                inverted
                  ? "border-[#1C1C1C] bg-[#1C1C1C] text-[#F2EFE6]"
                  : "border-[#6A6A6A]/50 bg-transparent text-[#4B473E] hover:border-[#1C1C1C] hover:text-[#242320]"
              )}
            >
              <FlipVertical2 className="h-3 w-3 stroke-[1.5]" aria-hidden="true" />
              <span>Invert</span>
            </button>

            <button
              type="button"
              onClick={() => setLocked((v) => !v)}
              aria-pressed={locked}
              className={cn(
                "crease-capsule inline-flex items-center gap-1.5 border px-3 py-1.5 text-[9px] transition-colors",
                "crease-caps",
                locked
                  ? "border-[#1C1C1C] bg-[#1C1C1C] text-[#F2EFE6]"
                  : "border-[#6A6A6A]/50 bg-transparent text-[#4B473E] hover:border-[#1C1C1C] hover:text-[#242320]"
              )}
            >
              {locked ? (
                <Lock className="h-3 w-3 stroke-[1.5]" aria-hidden="true" />
              ) : (
                <Unlock className="h-3 w-3 stroke-[1.5]" aria-hidden="true" />
              )}
              <span>{locked ? "Locked" : "Lock"}</span>
            </button>
          </div>

          <p className="crease-note text-[11px] text-[#5C574C]">{stateNote}</p>
        </div>
      </div>
    </section>
  );
}
