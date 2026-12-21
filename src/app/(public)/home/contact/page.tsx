import React from "react";
import { Github, Twitter, Linkedin, HardDrive, Mail } from "lucide-react";
import { getPublicSiteSettings } from "@/db/data-provider";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with Jeptah for research collaboration, engineering inquiries, and systems development.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="w-full space-y-10 pb-12">
      <header className="pt-2 border-b border-[#6E6658]/35 pb-8 space-y-2.5">
        <h1 className="font-editorial text-4xl sm:text-5xl font-normal tracking-tight text-[#1A1A18] leading-tight">
          Contact
        </h1>
        <p className="text-sm text-[#4A443A] leading-relaxed">
          For research collaboration and inquiries.
        </p>
      </header>

      <div className="space-y-6">
        {settings.contact_email && (
          <div className="border border-[#6E6658]/40 bg-[#DFD9CC] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3.5">
              <Mail className="w-5 h-5 text-[#6E6658] stroke-[1.5] shrink-0" />
              <div>
                <div className="tokonoma-caps text-[10px] text-[#5D5649]">
                  Direct Email
                </div>
                <div className="text-sm text-[#1A1A18] font-mono mt-0.5">
                  {settings.contact_email}
                </div>
              </div>
            </div>
            <a
              href={`mailto:${settings.contact_email}`}
              className="inline-flex items-center justify-center h-10 px-6 bg-[#2E6A8C] hover:bg-[#245773] border border-[#2E6A8C] text-[#E7E2D6] tokonoma-caps text-[11px] transition-colors shrink-0"
            >
              Send Mail
            </a>
          </div>
        )}

        <div className="border border-[#6E6658]/35 bg-[#DFD9CC] p-6 sm:p-7 space-y-5">
          <div className="tokonoma-caps text-[10px] text-[#5D5649]">
            Social &amp; Developer Channels
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {settings.social_links?.github && (
              <a
                href={settings.social_links.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between border border-[#6E6658]/35 bg-[#E7E2D6] p-4 hover:border-[#1A1A18] text-xs font-mono text-[#1A1A18] transition-colors"
              >
                <div className="flex items-center space-x-2.5">
                  <Github className="w-4 h-4 text-[#6E6658] stroke-[1.5]" />
                  <span>GitHub</span>
                </div>
                <span className="text-[#5D5649] text-[10px] uppercase tracking-wider">Open</span>
              </a>
            )}
            {settings.social_links?.twitter && (
              <a
                href={settings.social_links.twitter}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between border border-[#6E6658]/35 bg-[#E7E2D6] p-4 hover:border-[#1A1A18] text-xs font-mono text-[#1A1A18] transition-colors"
              >
                <div className="flex items-center space-x-2.5">
                  <Twitter className="w-4 h-4 text-[#6E6658] stroke-[1.5]" />
                  <span>Twitter / X</span>
                </div>
                <span className="text-[#5D5649] text-[10px] uppercase tracking-wider">Connect</span>
              </a>
            )}
            {settings.social_links?.linkedin && (
              <a
                href={settings.social_links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between border border-[#6E6658]/35 bg-[#E7E2D6] p-4 hover:border-[#1A1A18] text-xs font-mono text-[#1A1A18] transition-colors"
              >
                <div className="flex items-center space-x-2.5">
                  <Linkedin className="w-4 h-4 text-[#6E6658] stroke-[1.5]" />
                  <span>LinkedIn</span>
                </div>
                <span className="text-[#5D5649] text-[10px] uppercase tracking-wider">Network</span>
              </a>
            )}
            {settings.social_links?.gdrive && (
              <a
                href={settings.social_links.gdrive}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between border border-[#6E6658]/35 bg-[#E7E2D6] p-4 hover:border-[#1A1A18] text-xs font-mono text-[#1A1A18] transition-colors"
              >
                <div className="flex items-center space-x-2.5">
                  <HardDrive className="w-4 h-4 text-[#6E6658] stroke-[1.5]" />
                  <span>Google Drive Vault</span>
                </div>
                <span className="text-[#5D5649] text-[10px] uppercase tracking-wider">Mirror</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
