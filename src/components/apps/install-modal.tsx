"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download, ExternalLink, HardDrive } from "lucide-react";
import { Modal, ModalTrigger, ModalContent } from "@/components/ui/modal";

interface InstallModalProps {
  appTitle: string;
  version?: string | null;
  gdriveUrl?: string | null;
  installInstructions?: string | null;
}

export function InstallModal({
  appTitle,
  version,
  gdriveUrl,
  installInstructions,
}: InstallModalProps) {
  return (
    <Modal>
      <ModalTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 h-10 px-6 bg-[#2E6A8C] hover:bg-[#245773] border border-[#2E6A8C] text-[#E7E2D6] tokonoma-caps text-[11px] transition-colors cursor-pointer"
        >
          <HardDrive className="h-3.5 w-3.5 stroke-[1.5]" />
          <span>Download</span>
        </button>
      </ModalTrigger>
      <ModalContent
        className="tokonoma-modal max-w-lg"
        title={version ? `${appTitle} (${version})` : `Download ${appTitle}`}
        description={
          installInstructions
            ? "Download the package on Google Drive and follow the setup steps below."
            : "Get the latest release files from Google Drive."
        }
      >
        <div className="space-y-4 px-5 pt-3 pb-5 bg-[#E7E2D6] text-[#1A1A18]">
          <div className="border border-[#6E6658]/35 bg-[#DFD9CC] p-4 space-y-3">
            <div className="font-mono text-xs text-[#1A1A18]">
              Google Drive Download
            </div>
            {gdriveUrl ? (
              <a
                href={gdriveUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full h-10 items-center justify-center gap-2 bg-[#2E6A8C] hover:bg-[#245773] border border-[#2E6A8C] text-[#E7E2D6] font-mono text-xs uppercase tracking-[0.14em] transition-colors"
              >
                <Download className="h-3.5 w-3.5 stroke-[1.5]" />
                <span>Open Google Drive</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
            ) : (
              <div className="text-xs font-mono text-[#5D5649] p-3 border border-dashed border-[#6E6658]/40 text-center">
                Download link coming soon.
              </div>
            )}
          </div>

          {installInstructions && (
            <div className="border-t border-[#6E6658]/30 pt-4 space-y-2">
              <div className="tokonoma-caps text-[10px] text-[#5D5649]">
                Setup Steps
              </div>
              <div className="prose prose-xs max-w-none text-xs text-[#4A443A] leading-relaxed bg-[#DFD9CC] p-4 border border-[#6E6658]/35 prose-headings:text-[#1A1A18] prose-strong:text-[#1A1A18]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {installInstructions}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
