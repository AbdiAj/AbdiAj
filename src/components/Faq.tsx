'use client';

import { useState } from 'react';
import { ChevronDown } from './Icons';
import { cn } from '@/lib/utils';

export default function Faq({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <>
      <div className="divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
        {items.map((item, index) => {
          const isOpen = open === index;
          return (
            <div key={item.question}>
              <h3>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start transition hover:bg-ink-50"
                >
                  <span className="font-semibold text-ink-900">{item.question}</span>
                  <ChevronDown
                    width={18}
                    height={18}
                    className={cn('shrink-0 text-ink-400 transition-transform', isOpen && 'rotate-180')}
                  />
                </button>
              </h3>
              {isOpen && (
                <div className="animate-fade-in px-5 pb-5 text-sm leading-relaxed text-ink-600">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: items.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          }),
        }}
      />
    </>
  );
}
