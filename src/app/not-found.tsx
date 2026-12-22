import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { Metadata } from "next";
import Link from "next/link";
import { layoutOptions } from "@/features/shell/layout-options";

export const metadata: Metadata = { title: "Página no encontrada" };

const NotFoundPage = () => (
  <HomeLayout {...layoutOptions}>
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Esta página no existe</h1>
      <p className="text-fd-muted-foreground">Revisa la dirección o usa la búsqueda para encontrar lo que necesitas.</p>
      <Link href="/invoicing" className="font-medium text-brand-text underline underline-offset-4">
        Ir a la documentación
      </Link>
    </div>
  </HomeLayout>
);

export default NotFoundPage;
