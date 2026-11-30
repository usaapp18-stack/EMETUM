import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

import { EMETUM_FAQ_ITEMS, FaqItem } from '../../data/faq';

export { EMETUM_FAQ_ITEMS };
export type { FaqItem };

interface FaqAccordionProps {
  items?: FaqItem[];
  defaultOpenId?: string;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({
  items = EMETUM_FAQ_ITEMS,
  defaultOpenId = items[0]?.id,
}) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId || null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="divide-y divide-[#202623]/14 border-y border-[#202623]/14">
      {items.map((item, index) => {
        const isOpen = openId === item.id;
        const numberLabel = String(index + 1).padStart(2, '0');
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-btn-${item.id}`;

        return (
          <div key={item.id} className="py-5 sm:py-6">
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(item.id)}
              className="w-full text-left flex items-start justify-between gap-4 sm:gap-6 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#136045] focus-visible:outline-offset-4"
            >
              <div className="flex items-baseline gap-3 sm:gap-5 min-w-0">
                <span className="font-mono text-xs font-bold text-[#136045] shrink-0 tabular-nums">
                  {numberLabel}
                </span>
                <span
                  className={`text-base sm:text-lg font-bold tracking-tight transition-colors leading-snug ${
                    isOpen
                      ? 'text-[#202623]'
                      : 'text-[#202623] group-hover:text-[#136045]'
                  }`}
                >
                  {item.question}
                </span>
              </div>

              <span
                className={`mt-1 shrink-0 transition-colors ${
                  isOpen ? 'text-[#197A59]' : 'text-[#4B544F] group-hover:text-[#136045]'
                }`}
                aria-hidden="true"
              >
                {isOpen ? (
                  <Minus className="w-4 h-4" strokeWidth={2} />
                ) : (
                  <Plus className="w-4 h-4" strokeWidth={2} />
                )}
              </span>
            </button>

            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="pt-3.5 pl-0 sm:pl-9 max-w-3xl"
              >
                <p className="typo-body text-[#4B544F] leading-relaxed">
                  {item.answer}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
