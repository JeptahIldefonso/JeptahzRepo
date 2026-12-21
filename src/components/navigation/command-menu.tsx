"use client";

import React, { useState, useEffect, useDeferredValue, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, FileText, Box, CornerDownLeft, Loader2 } from "lucide-react";
import { Modal, ModalContent } from "@/components/ui/modal";

interface SearchItem {
  id: string;
  title: string;
  type: string;
  slug: string;
  href: string;
}

interface CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items?: SearchItem[];
}

export function CommandMenu({ open, onOpenChange, items = [] }: CommandMenuProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const isPending = query !== deferredQuery;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return q
      ? items.filter(
          (i) =>
            i.title.toLowerCase().includes(q) ||
            i.type.toLowerCase().includes(q)
        )
      : items.slice(0, 8);
  }, [items, deferredQuery]);

  const handleSelect = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        className="tokonoma-modal max-w-lg p-0 overflow-hidden"
        title="Search Archive"
      >
        <div className="flex items-center border-b border-[#6E6658]/35 px-4 bg-[#DFD9CC]">
          {isPending ? (
            <Loader2 className="h-4 w-4 text-[#2E6A8C] mr-2.5 stroke-[1.5] animate-spin" />
          ) : (
            <Search className="h-4 w-4 text-[#5D5649] mr-2.5 stroke-[1.5]" />
          )}
          <input
            type="text"
            placeholder="Search docs, projects, theory, syllabi..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent py-3 text-xs font-mono text-[#1A1A18] focus:outline-none placeholder:text-[#5D5649]"
            autoFocus
          />
        </div>

        <div className="max-h-72 overflow-y-auto p-2 bg-[#E7E2D6]">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs font-mono text-[#5D5649]">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.href)}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-[#DFD9CC] border border-transparent hover:border-[#6E6658]/30 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {item.type === "app" ? (
                      <Box className="w-3.5 h-3.5 text-[#5D5649] stroke-[1.5] group-hover:text-[#1A1A18] shrink-0" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-[#5D5649] stroke-[1.5] group-hover:text-[#1A1A18] shrink-0" />
                    )}
                    <span className="font-mono text-xs text-[#1A1A18] truncate">
                      {item.title}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0 ml-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#5D5649] border border-[#6E6658]/35 px-1.5 py-0.5">
                      {item.type}
                    </span>
                    <CornerDownLeft className="w-3 h-3 text-[#2E6A8C] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#6E6658]/30 px-4 py-2.5 bg-[#DFD9CC] flex items-center justify-between text-[10px] font-mono text-[#5D5649]">
          <span>Select to open</span>
          <span>ESC to close</span>
        </div>
      </ModalContent>
    </Modal>
  );
}
