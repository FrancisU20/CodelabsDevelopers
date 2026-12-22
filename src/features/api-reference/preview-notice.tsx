import type { Availability } from "@/contract/availability";

export const PreviewNotice = ({ availability }: { readonly availability: Availability }) =>
  availability === "released" ? null : (
    <p className="not-prose rounded-md border border-dashed px-3 py-2 text-sm text-fd-muted-foreground">
      <strong className="font-semibold text-fd-foreground">Vista previa.</strong> Esta operación aún no está habilitada
      para clientes.
    </p>
  );
