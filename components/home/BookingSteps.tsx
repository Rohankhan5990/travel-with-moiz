import { WhatsAppButton } from "@/components/WhatsAppButton";

const steps = [
  { name: "Pick a tour", text: "Compare days, prices and routes, then choose your departure city." },
  { name: "Message us", text: "Send your dates and group size on WhatsApp. We confirm seats and rooms." },
  { name: "Hold your seat", text: "Pay the advance, usually half. We send the receipt and your pickup point." },
];

export function BookingSteps() {
  return (
    <section aria-labelledby="steps-title" className="px-4 pt-14 sm:pt-16">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h2 id="steps-title" className="display text-[2.75rem] text-ink sm:text-[3.5rem] lg:text-[4rem]">
            Booked in three steps
          </h2>
          <WhatsAppButton>Start on WhatsApp</WhatsAppButton>
        </div>
        <ol className="mt-10 grid gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.name} className="flex items-start gap-5 rounded-2xl bg-ice p-5 sm:p-6">
              <span aria-hidden className="display text-[3.5rem] leading-[0.75]! text-signal sm:text-6xl">
                {i + 1}
              </span>
              <div>
                <h3 className="display text-3xl text-ink sm:text-[2.5rem]">{step.name}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
