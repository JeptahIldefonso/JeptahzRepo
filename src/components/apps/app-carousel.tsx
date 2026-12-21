"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { X, ZoomIn, ExternalLink } from "lucide-react";

export interface CarouselImage {
  url: string;
  caption?: string;
}

interface AppCarouselProps {
  images: CarouselImage[];
  title: string;
}

const SWIPE_THRESHOLD_PX = 48;

export function AppCarousel({ images, title }: AppCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const touchX = useRef<number | null>(null);

  const count = images?.length || 0;

  const step = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setCurrentIndex((i) => (i + delta + count) % count);
    },
    [count]
  );

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setZoomed(false);
      } else if (event.key === "ArrowLeft") {
        step(-1);
      } else if (event.key === "ArrowRight") {
        step(1);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  useEffect(() => {
    if (zoomed) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [zoomed]);

  if (!images || count === 0) {
    return (
      <div className="flex h-64 w-full items-center justify-center border border-[#6E6658]/35 bg-[#DFD9CC] text-xs font-mono text-[#5D5649]">
        No preview images available
      </div>
    );
  }

  const currentImg = images[currentIndex] || images[0];

  function onTouchStart(event: React.TouchEvent) {
    touchX.current = event.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: React.TouchEvent) {
    if (touchX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchX.current;
    const dx = endX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
      step(dx < 0 ? 1 : -1);
    }
  }

  return (
    <div className="relative w-full select-none space-y-4">
      <div
        className="relative flex items-center justify-center w-full px-0 sm:px-14"
        onTouchStart={count > 1 ? onTouchStart : undefined}
        onTouchEnd={count > 1 ? onTouchEnd : undefined}
      >
        {count > 1 && (
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous screenshot"
            className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center border border-[#6E6658]/40 bg-[#E7E2D6] text-[#1A1A18] hover:border-[#1A1A18] transition-colors text-base cursor-pointer"
          >
            ←
          </button>
        )}

        <div
          onClick={() => setZoomed(true)}
          className="group relative w-full max-w-5xl border border-[#6E6658]/40 bg-[#DFD9CC] p-3 sm:p-5 hover:border-[#6E6658] transition-colors cursor-zoom-in"
        >
          <div className="relative flex items-center justify-center w-full min-h-[260px] sm:min-h-[440px] max-h-[620px] overflow-hidden bg-[#D6CFC0]">
            <div className="relative w-full h-[260px] sm:h-[440px] max-h-[580px]">
              <Image
                src={currentImg.url}
                alt={currentImg.caption || `${title} screenshot ${currentIndex + 1}`}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain"
                priority={currentIndex === 0}
              />
            </div>

            <div className="absolute bottom-3 right-3 bg-[#2A2F28]/90 text-[#E7E2D6] px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] uppercase flex items-center space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <ZoomIn className="w-3 h-3 stroke-[1.5]" />
              <span>Fullscreen</span>
            </div>
          </div>
        </div>

        {count > 1 && (
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next screenshot"
            className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center border border-[#6E6658]/40 bg-[#E7E2D6] text-[#1A1A18] hover:border-[#1A1A18] transition-colors text-base cursor-pointer"
          >
            →
          </button>
        )}
      </div>

      {count > 1 && (
        <div className="flex sm:hidden items-center justify-center space-x-6 pt-1">
          <button
            type="button"
            onClick={() => step(-1)}
            className="px-4 py-1.5 text-xs font-mono border border-[#6E6658]/45 bg-[#DFD9CC] text-[#1A1A18]"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            className="px-4 py-1.5 text-xs font-mono border border-[#6E6658]/45 bg-[#DFD9CC] text-[#1A1A18]"
          >
            Next →
          </button>
        </div>
      )}

      {count > 1 && (
        <div className="text-center font-mono text-xs text-[#5D5649] tracking-[0.22em] pt-1">
          {String(currentIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </div>
      )}

      {currentImg.caption && (
        <p className="text-center font-mono text-xs text-[#5D5649]">
          {currentImg.caption}
        </p>
      )}

      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomed(false)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#1A1A18]/95 p-4 sm:p-6 select-none cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl flex items-center justify-between text-[#E7E2D6] font-mono text-xs pb-3 border-b border-[#B8B09F]/25"
          >
            <div className="flex items-center space-x-3">
              <span className="tracking-[0.14em] uppercase">{title}</span>
              <span className="text-[#B8B09F]/60">/</span>
              <span className="text-[#B8B09F]">
                {String(currentIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              {currentImg.caption && (
                <>
                  <span className="text-[#B8B09F]/60">/</span>
                  <span className="text-[#C5BEB0] truncate max-w-md">
                    {currentImg.caption}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <a
                href={currentImg.url}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 text-[#C5BEB0] hover:text-[#E7E2D6] border border-[#B8B09F]/30"
                title="Open original high-res image"
              >
                <ExternalLink className="w-4 h-4 stroke-[1.5]" />
              </a>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-1.5 text-[#C5BEB0] hover:text-[#E7E2D6] border border-[#B8B09F]/30 cursor-pointer"
                title="Close (Esc)"
                aria-label="Close"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 w-full max-w-6xl flex items-center justify-center p-2 cursor-default"
          >
            {count > 1 && (
              <button
                type="button"
                onClick={() => step(-1)}
                className="absolute left-2 sm:left-4 z-20 h-11 w-11 flex items-center justify-center border border-[#B8B09F]/40 bg-[#2A2F28]/90 text-[#E7E2D6] hover:border-[#E7E2D6] transition-colors text-lg cursor-pointer"
                aria-label="Previous"
              >
                ←
              </button>
            )}

            <img
              src={currentImg.url}
              alt={currentImg.caption || `${title} screenshot`}
              className="max-h-[82vh] max-w-full object-contain"
            />

            {count > 1 && (
              <button
                type="button"
                onClick={() => step(1)}
                className="absolute right-2 sm:right-4 z-20 h-11 w-11 flex items-center justify-center border border-[#B8B09F]/40 bg-[#2A2F28]/90 text-[#E7E2D6] hover:border-[#E7E2D6] transition-colors text-lg cursor-pointer"
                aria-label="Next"
              >
                →
              </button>
            )}
          </div>

          <div className="font-mono text-[10px] text-[#B8B09F] tracking-[0.16em] uppercase">
            ← / → Navigate &bull; ESC Close
          </div>
        </div>
      )}
    </div>
  );
}
