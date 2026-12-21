"use client";

import React, { useState, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ZoomIn, X, ExternalLink, Maximize2 } from "lucide-react";

interface DocContentProps {
  content: string;
  coverImageUrl?: string | null;
  coverImageCaption?: string | null;
}

interface ActiveImage {
  src: string;
  alt?: string;
}

export function DocContent({
  content,
  coverImageUrl,
  coverImageCaption,
}: DocContentProps) {
  const [activeImage, setActiveImage] = useState<ActiveImage | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setActiveImage(null);
    }
  }, []);

  useEffect(() => {
    if (activeImage) {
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
  }, [activeImage, handleKeyDown]);

  return (
    <div className="space-y-8">
      {coverImageUrl && (
        <figure className="space-y-2">
          <div
            onClick={() =>
              setActiveImage({
                src: coverImageUrl,
                alt: coverImageCaption || "Document Cover Image",
              })
            }
            className="group relative overflow-hidden border border-[#6E6658]/35 bg-[#DFD9CC] cursor-zoom-in transition-colors hover:border-[#6E6658]"
          >
            <img
              src={coverImageUrl}
              alt={coverImageCaption || "Cover"}
              className="w-full max-h-[460px] object-cover"
              loading="lazy"
            />
            <div className="absolute top-3 right-3 bg-[#2A2F28]/90 text-[#E7E2D6] border border-[#B8B09F]/30 px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase flex items-center space-x-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
              <Maximize2 className="w-3 h-3 stroke-[1.5]" />
              <span>Zoom</span>
            </div>
          </div>
          {coverImageCaption && (
            <figcaption className="font-mono text-[11px] text-[#5D5649] text-center">
              {coverImageCaption}
            </figcaption>
          )}
        </figure>
      )}

      <div className="prose prose-sm sm:prose-base max-w-none tokonoma-prose leading-relaxed">
        {content ? (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              img: ({ node, ...props }) => {
                const src = (props.src as string) || "";
                const alt = (props.alt as string) || "";

                return (
                  <figure className="my-6 space-y-2">
                    <div
                      onClick={() => setActiveImage({ src, alt })}
                      className="group relative inline-block w-full overflow-hidden border border-[#6E6658]/35 bg-[#DFD9CC] cursor-zoom-in transition-colors hover:border-[#6E6658]"
                    >
                      <img
                        {...props}
                        src={src}
                        alt={alt}
                        loading="lazy"
                        className="w-full h-auto max-h-[640px] object-contain"
                      />
                      <div className="absolute bottom-3 right-3 bg-[#2A2F28]/90 text-[#E7E2D6] border border-[#B8B09F]/30 px-2.5 py-1 font-mono text-[10px] tracking-wider flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn className="w-3 h-3 stroke-[1.5]" />
                        <span>HD VIEW</span>
                      </div>
                    </div>
                    {alt && (
                      <figcaption className="font-mono text-[11px] text-[#5D5649] text-center">
                        {alt}
                      </figcaption>
                    )}
                  </figure>
                );
              },
            }}
          >
            {content}
          </ReactMarkdown>
        ) : (
          <p>No content has been authored for this document yet.</p>
        )}
      </div>

      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveImage(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#1A1A18]/95 p-4 sm:p-6 select-none cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-6xl flex items-center justify-between text-[#E7E2D6] font-mono text-xs pb-3 border-b border-[#B8B09F]/25"
          >
            <div className="truncate pr-4 flex items-center space-x-2">
              <span className="border border-[#B8B09F]/35 px-1.5 py-0.5 text-[10px] uppercase tracking-wider">
                HD Preview
              </span>
              <span className="text-[#E7E2D6] truncate font-sans text-sm">
                {activeImage.alt || "High-Definition Visual"}
              </span>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <a
                href={activeImage.src}
                target="_blank"
                rel="noreferrer"
                download
                className="p-1.5 text-[#C5BEB0] hover:text-[#E7E2D6] border border-[#B8B09F]/30 transition-colors"
                title="Open in new tab / Full Resolution"
              >
                <ExternalLink className="w-4 h-4 stroke-[1.5]" />
              </a>
              <button
                type="button"
                onClick={() => setActiveImage(null)}
                className="p-1.5 text-[#C5BEB0] hover:text-[#E7E2D6] border border-[#B8B09F]/30 transition-colors cursor-pointer"
                title="Close (Esc)"
                aria-label="Close"
              >
                <X className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex-1 w-full max-w-6xl flex items-center justify-center py-4 cursor-default"
          >
            <img
              src={activeImage.src}
              alt={activeImage.alt || "HD View"}
              className="max-h-[82vh] max-w-full object-contain"
            />
          </div>

          <div className="font-mono text-[10px] text-[#B8B09F] tracking-[0.16em] uppercase">
            ESC or click outside to close
          </div>
        </div>
      )}
    </div>
  );
}
