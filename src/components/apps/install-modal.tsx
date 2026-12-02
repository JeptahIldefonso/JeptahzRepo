"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download, ExternalLink, HardDrive } from "lucide-react";
import { Modal, ModalTrigger, ModalContent } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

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
        <Button variant="default" size="sm" className="group">
          <HardDrive className="mr-1.5 h-3.5 w-3.5 stroke-[1.5]" />
          <span>Download</span>
        </Button>
      </ModalTrigger>
      <ModalContent
        className="max-w-lg"
        title={version ? `${appTitle} (${version})` : `Download ${appTitle}`}
        description={
          installInstructions
            ? "Download the package on Google Drive and follow the setup steps below."
            : "Get the latest release files from Google Drive."
        }
      >
        <div className="space-y-4 px-5 pt-3 pb-5">
          {/* Direct Google Drive Action Box */}
          <div className="border border-border bg-bg p-4 rounded-[2px] space-y-3">
            <div className="font-mono text-xs font-medium text-fg">
              Google Drive Download
            </div>
            {gdriveUrl ? (
              <a
                href={gdriveUrl}
                target="_blank"
                rel="noreferrer"
                className="block w-full"
              >
                <Button size="md" className="w-full">
                  <Download className="mr-2 h-4 w-4 stroke-[1.5]" />
                  <span>Open Google Drive</span>
                  <ExternalLink className="ml-2 h-3.5 w-3.5 opacity-60" />
                </Button>
              </a>
            ) : (
              <div className="text-xs font-mono text-fg-subtle p-2 border border-border border-dashed text-center">
                Download link coming soon.
              </div>
            )}
          </div>

          {/* Step-by-Step Instructions */}
          {installInstructions && (
            <div className="border-t border-border pt-3 space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-wider text-fg font-medium">
                Setup Steps
              </div>
              <div className="prose prose-xs max-w-none text-xs text-fg-muted leading-relaxed bg-bg p-3 border border-border rounded-[2px] prose-headings:font-sans prose-headings:text-fg prose-headings:text-xs prose-headings:font-semibold prose-headings:my-1 prose-strong:text-fg prose-p:my-1 prose-ol:my-1 prose-ul:my-1">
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
