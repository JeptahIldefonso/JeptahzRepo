"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Download, ZoomIn, X, ChevronLeft, ChevronRight } from "lucide-react";
import { EntryMediaItem } from "@/db/data-provider";

interface PostMediaMosaicProps {
  media: EntryMediaItem[];
  postTitle: string;
}

export function PostMediaMosaic({ media, postTitle }: PostMediaMosaicProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const images = media.filter((m) => m.type === "image");
  const count = images.length;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (activeIdx === null) return;
      if (e.key === "Escape") {
        setActiveIdx(null);
      } else if (e.key === "ArrowLeft") {
        setActiveIdx((prev) => (prev !== null && prev > 0 ? prev - 1 : count - 1));
      } else if (e.key === "ArrowRight") {
        setActiveIdx((prev) => (prev !== null && prev < count - 1 ? prev + 1 : 0));
      }
    },
    [activeIdx, count]
  );

  useEffect(() => {
    if (activeIdx !== null) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIdx, handleKeyDown]);

  if (count === 0) return null;

  async function downloadImage(url: string, index: number, e: React.MouseEvent) {
    e.stopPropagation();
    try {
      const response = await fetch(url, { mode: "cors" });
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      const cleanTitle = postTitle.toLowerCase().replace(/[^a-z0-9]/g, "-").slice(0, 30);
      link.download = `${cleanTitle}-hd-photo-${index + 1}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, "_blank");
    }
  }

  const activeImage = activeIdx !== null ? images[activeIdx] : null;

  return (
    <div className="w-full select-none">
      {count === 1 && (
        <div
          onClick={() => setActiveIdx(0)}
          className="group relative overflow-hidden border border-[#6A6A6A]/35 bg-[#E7E2D4] cursor-zoom-in flex items-center justify-center"
        >
          <img
            src={images[0].url}
            alt={images[0].caption || postTitle}
            draggable="true"
            className="w-full h-auto max-h-[640px] object-contain mx-auto"
            loading="lazy"
          />

          <div className="absolute top-2.5 right-2.5 flex items-center space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={(e) => downloadImage(images[0].url, 0, e)}
              title="Download HD Photo"
              className="px-2 py-1 bg-[#1C1C1C]/90 hover:bg-[#242320] text-[#F2EFE6] border border-[#A8A8A8]/30 text-[10px] font-mono flex items-center space-x-1 cursor-pointer"
            >
              <Download className="w-3 h-3 stroke-[1.5]" />
              <span>HD</span>
            </button>
            <div className="p-1.5 bg-[#1C1C1C]/90 text-[#F2EFE6] border border-[#A8A8A8]/30">
              <ZoomIn className="w-3 h-3 stroke-[1.5]" />
            </div>
          </div>

          {images[0].caption && (
            <div className="absolute bottom-0 inset-x-0 bg-[#242320]/80 px-3 py-2 text-[#F2EFE6] font-mono text-[11px] truncate">
              {images[0].caption}
            </div>
          )}
        </div>
      )}

      {count === 2 && (
        <div className="grid grid-cols-2 gap-1.5 overflow-hidden border border-[#6A6A6A]/35 bg-[#6A6A6A]/20">
          {images.map((img, idx) => (
            <div
              key={img.id || idx}
              onClick={() => setActiveIdx(idx)}
              className="group relative h-60 sm:h-72 overflow-hidden bg-[#E7E2D4] cursor-zoom-in"
            >
              <img
                src={img.url}
                alt={img.caption || `${postTitle} photo ${idx + 1}`}
                draggable="true"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => downloadImage(img.url, idx, e)}
                  title="Download HD Photo"
                  className="px-2 py-1 bg-[#1C1C1C]/90 hover:bg-[#242320] text-[#F2EFE6] border border-[#A8A8A8]/30 text-[10px] font-mono flex items-center space-x-1 cursor-pointer"
                >
                  <Download className="w-3 h-3 stroke-[1.5]" />
                  <span>HD</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {count === 3 && (
        <div className="grid grid-cols-3 gap-1.5 overflow-hidden border border-[#6A6A6A]/35 bg-[#6A6A6A]/20 h-72 sm:h-80">
          <div
            onClick={() => setActiveIdx(0)}
            className="group relative col-span-2 h-full overflow-hidden bg-[#E7E2D4] cursor-zoom-in"
          >
            <img
              src={images[0].url}
              alt={images[0].caption || postTitle}
              draggable="true"
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={(e) => downloadImage(images[0].url, 0, e)}
                title="Download HD Photo"
                className="px-2 py-1 bg-[#1C1C1C]/90 hover:bg-[#242320] text-[#F2EFE6] border border-[#A8A8A8]/30 text-[10px] font-mono flex items-center space-x-1 cursor-pointer"
              >
                <Download className="w-3 h-3 stroke-[1.5]" />
                <span>HD</span>
              </button>
            </div>
          </div>

          <div className="grid grid-rows-2 gap-1.5 h-full">
            {images.slice(1, 3).map((img, i) => {
              const realIdx = i + 1;
              return (
                <div
                  key={img.id || realIdx}
                  onClick={() => setActiveIdx(realIdx)}
                  className="group relative h-full overflow-hidden bg-[#E7E2D4] cursor-zoom-in"
                >
                  <img
                    src={img.url}
                    alt={img.caption || `${postTitle} photo ${realIdx + 1}`}
                    draggable="true"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => downloadImage(img.url, realIdx, e)}
                      title="Download HD Photo"
                      className="p-1 bg-[#1C1C1C]/90 hover:bg-[#242320] text-[#F2EFE6] border border-[#A8A8A8]/30 cursor-pointer"
                    >
                      <Download className="w-3 h-3 stroke-[1.5]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {count >= 4 && (
        <div className="grid grid-cols-2 gap-1.5 overflow-hidden border border-[#6A6A6A]/35 bg-[#6A6A6A]/20 h-72 sm:h-80">
          {images.slice(0, 4).map((img, idx) => {
            const isLast = idx === 3 && count > 4;
            return (
              <div
                key={img.id || idx}
                onClick={() => setActiveIdx(idx)}
                className="group relative h-full overflow-hidden bg-[#E7E2D4] cursor-zoom-in"
              >
                <img
                  src={img.url}
                  alt={img.caption || `${postTitle} photo ${idx + 1}`}
                  draggable="true"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />

                {isLast && (
                  <div className="absolute inset-0 bg-[#242320]/65 flex items-center justify-center text-[#F2EFE6] font-mono text-xl">
                    +{count - 3}
                  </div>
                )}

                {!isLast && (
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={(e) => downloadImage(img.url, idx, e)}
                      title="Download HD Photo"
                      className="p-1.5 bg-[#1C1C1C]/90 hover:bg-[#242320] text-[#F2EFE6] border border-[#A8A8A8]/30 cursor-pointer"
                    >
                      <Download className="w-3 h-3 stroke-[1.5]" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeImage && activeIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIdx(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#242320]/95 p-4 sm:p-6 cursor-zoom-out select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex items-center justify-between text-[#F2EFE6] font-mono text-xs pb-3 border-b border-[#A8A8A8]/25"
          >
            <div className="flex items-center space-x-2 truncate max-w-md">
              <span className="truncate">{postTitle}</span>
              <span className="text-[#A8A8A8]/50">/</span>
              <span className="text-[#A8A8A8] text-[11px]">
                {activeIdx + 1} / {count}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={(e) => downloadImage(activeImage.url, activeIdx, e)}
                className="px-3 py-1.5 bg-[#1C1C1C] hover:bg-[#1C1C1C] text-[#F2EFE6] border border-[#A8A8A8]/30 font-mono text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 stroke-[1.5]" />
                <span>Download Original</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                className="p-1.5 text-[#C9C5B9] hover:text-[#F2EFE6] border border-[#A8A8A8]/30 transition-colors cursor-pointer"
                aria-label="Close Lightbox"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 flex items-center justify-center w-full max-w-5xl my-4 overflow-hidden"
          >
            {count > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIdx((prev) => (prev !== null && prev > 0 ? prev - 1 : count - 1))
                }
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 bg-[#1C1C1C]/90 text-[#F2EFE6] border border-[#A8A8A8]/35 hover:border-[#F2EFE6] transition-colors cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6 stroke-[1.5]" />
              </button>
            )}

            <img
              src={activeImage.url}
              alt={activeImage.caption || postTitle}
              className="max-h-[80vh] max-w-full object-contain"
            />

            {count > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIdx((prev) => (prev !== null && prev < count - 1 ? prev + 1 : 0))
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 bg-[#1C1C1C]/90 text-[#F2EFE6] border border-[#A8A8A8]/35 hover:border-[#F2EFE6] transition-colors cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6 stroke-[1.5]" />
              </button>
            )}
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl text-center font-mono text-xs text-[#A8A8A8] py-2 border-t border-[#A8A8A8]/20"
          >
            {activeImage.caption || "Original Resolution Capture"}
          </div>
        </div>
      )}
    </div>
  );
}
