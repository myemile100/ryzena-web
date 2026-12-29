"use client";

import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

interface FAQAccordionProps {
  items: AccordionItem[];
  theme?: "dark" | "light";
}

export function FAQAccordion({ items, theme = "dark" }: FAQAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const isLight = theme === "light";

  return (
    <div className={`divide-y ${isLight ? "divide-obsidian/12 border-y border-obsidian/12" : "divide-alabaster/10 border-y border-alabaster/10"}`}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-5 sm:py-6">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                id={`faq-trigger-${item.id}`}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="group flex w-full items-start justify-between gap-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal rounded-lg py-1"
              >
                <span
                  className={`font-display text-lg font-semibold leading-snug sm:text-xl transition-colors ${
                    isLight
                      ? "text-obsidian group-hover:text-[#3c5a00]"
                      : "text-alabaster group-hover:text-cobalt-bright"
                  }`}
                >
                  {item.question}
                </span>
                <span
                  aria-hidden="true"
                  className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isOpen
                      ? "border-cobalt bg-cobalt text-obsidian"
                      : isLight
                      ? "border-obsidian/20 text-obsidian group-hover:border-obsidian"
                      : "border-alabaster/20 text-alabaster group-hover:border-alabaster/50"
                  }`}
                >
                  {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </span>
              </button>
            </h3>
            <div
              id={`faq-panel-${item.id}`}
              role="region"
              aria-labelledby={`faq-trigger-${item.id}`}
              hidden={!isOpen}
              className="mt-4 pr-10"
            >
              <p className={`text-sm leading-relaxed sm:text-base ${isLight ? "text-obsidian/75" : "text-stone"}`}>
                {item.answer}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
