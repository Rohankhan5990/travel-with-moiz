import { Plus } from "lucide-react";
import { faqs } from "@/lib/tours";

export function FAQ({ items = faqs }: { items?: { question: string; answer: string }[] }) {
  return (
    <div className="border-t border-line">
      {items.map((faq) => (
        <details key={faq.question} name="faq" className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-base font-bold text-ink transition-colors hover:text-signal sm:text-lg [&::-webkit-details-marker]:hidden">
            {faq.question}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ice transition-colors duration-300 group-open:bg-ink group-open:text-white">
              <Plus className="h-5 w-5 transition-transform duration-300 group-open:rotate-45" aria-hidden />
            </span>
          </summary>
          <p className="max-w-2xl pb-5 pr-4 leading-relaxed text-ink-soft">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
