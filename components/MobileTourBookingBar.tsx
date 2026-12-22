import { WhatsAppButton } from "@/components/WhatsAppButton";

export function MobileTourBookingBar({ message, price }: { message: string; price: string }) {
  return (
    <>
      {/* Room for the bar, so it never sits on the last lines of the footer. */}
      <style>{"@media (max-width: 1023px) { body { padding-bottom: 5rem } }"}</style>
      <aside
        aria-label="Book this tour"
        className="fixed inset-x-0 bottom-0 z-[65] border-t border-line bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-10px_30px_-18px_rgb(11_27_69/0.35)] lg:hidden"
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <p className="min-w-0 leading-tight">
            <span className="block text-xl font-extrabold tracking-tight">{price}</span>
            <span className="text-sm text-ink-soft">per person</span>
          </p>
          <WhatsAppButton message={message} className="shrink-0 bg-signal px-5 hover:bg-signal-deep">
            Book on WhatsApp
          </WhatsAppButton>
        </div>
      </aside>
    </>
  );
}
