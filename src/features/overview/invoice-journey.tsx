import { INVOICE_JOURNEY_STEPS } from "./invoice-journey-steps";

const LAST_STEP = INVOICE_JOURNEY_STEPS.length - 1;

export const InvoiceJourney = () => (
  <div className="@container not-prose my-8">
    <ol className="grid @2xl:grid-cols-5" aria-label="Recorrido de una factura">
      {INVOICE_JOURNEY_STEPS.map(({ status, title, detail }, index) => (
        <li
          key={status}
          className="relative border-s ps-5 pb-6 @2xl:border-s-0 @2xl:border-t @2xl:ps-0 @2xl:pe-4 @2xl:pt-5 @2xl:pb-0"
        >
          <span
            aria-hidden
            className={`absolute -start-[5px] top-1 size-2.5 rounded-full border-2 border-brand-text @2xl:start-0 @2xl:-top-[5px] ${index === LAST_STEP ? "bg-brand-text" : "bg-fd-background"}`}
          />
          <p className="font-display font-semibold">{title}</p>
          <code className="font-mono text-xs text-brand-text">{status}</code>
          <p className="mt-1 text-sm text-fd-muted-foreground">{detail}</p>
        </li>
      ))}
    </ol>
  </div>
);
