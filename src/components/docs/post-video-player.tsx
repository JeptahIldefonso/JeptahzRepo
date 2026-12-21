"use client";

import React, { useRef } from "react";
import { Video, Film, Download } from "lucide-react";

interface PostVideoPlayerProps {
  videoUrl: string;
  caption?: string;
  fileSizeMb?: number;
}

export function PostVideoPlayer({ videoUrl, caption, fileSizeMb }: PostVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const youtubeMatch = videoUrl.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );

  if (youtubeMatch) {
    const videoId = youtubeMatch[1];
    return (
      <div className="w-full space-y-1.5 select-none">
        <div className="relative w-full aspect-video overflow-hidden border border-[#6E6658]/35 bg-[#1A1A18]">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            title="Video Player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
        <div className="flex items-center justify-between font-mono text-[10px] text-[#5D5649] px-0.5">
          <span>{caption || "Embedded Video"}</span>
          <span className="flex items-center space-x-1">
            <Film className="w-3 h-3 stroke-[1.5]" />
            <span>YouTube Stream</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-1.5 select-none">
      <div className="group relative w-full aspect-video overflow-hidden border border-[#6E6658]/35 bg-[#1A1A18]">
        <video
          ref={videoRef}
          src={videoUrl}
          playsInline
          controls
          className="w-full h-full object-contain"
        />

        <div className="absolute top-2.5 right-2.5 pointer-events-none z-10 flex items-center space-x-1.5 font-mono text-[9px] tracking-wider uppercase px-2 py-0.5 bg-[#2A2F28]/90 text-[#E7E2D6] border border-[#B8B09F]/30">
          <Video className="w-3 h-3 stroke-[1.5]" />
          <span>{fileSizeMb ? `${fileSizeMb}MB` : "Video"}</span>
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-[#5D5649] px-0.5">
        <span className="truncate max-w-sm">{caption || "Screen Recording / Video Walkthrough"}</span>
        <a
          href={videoUrl}
          download
          className="hover:text-[#1A1A18] flex items-center space-x-1 transition-colors"
        >
          <Download className="w-3 h-3 stroke-[1.5]" />
          <span>Save Video</span>
        </a>
      </div>
    </div>
  );
}
