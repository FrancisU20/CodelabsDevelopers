import type { JourneyStep } from "./journey-step";

export const INVOICE_JOURNEY_STEPS: readonly JourneyStep[] = [
  { status: "ACCEPTED", title: "Admitida", detail: "Recibes el 202. La factura quedó registrada." },
  { status: "NUMBER_CLAIMED", title: "Numerada", detail: "Su número de la serie queda reservado." },
  { status: "SIGNED", title: "Firmada", detail: "Codelabs firma el XML." },
  { status: "SRI_RECEIVED", title: "Recibida", detail: "El SRI la recibió y la procesa." },
  { status: "AUTHORIZED", title: "Autorizada", detail: "El SRI la autorizó." },
];
