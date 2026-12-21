import { HomeLayout } from "fumadocs-ui/layouts/home";
import Link from "next/link";
import { contract } from "@/composition/contract";
import { CodePanel } from "@/features/request-console/code-panel";
import { layoutOptions } from "@/features/shell/layout-options";
import { createHttpRequest } from "@/request/create-http-request";
import { createRequestDraft } from "@/request/create-request-draft";

const HomePage = () => {
  const [sample] = contract.operations;
  return (
    <HomeLayout {...layoutOptions}>
      <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
        <div>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            Conecta tu sistema con Codelabs
          </h1>
          <p className="mt-5 max-w-md text-lg text-fd-muted-foreground">
            Referencia de la API y un simulador para probar cada respuesta antes de escribir código.
          </p>
          <Link href="/invoicing" className="group mt-10 block border-y py-5 transition-colors hover:border-brand-text">
            <span className="font-display text-xl font-semibold group-hover:text-brand-text">Codelabs Invoicing</span>
            <span className="mt-1 block text-fd-muted-foreground">Facturación electrónica para Ecuador</span>
          </Link>
        </div>
        {sample === undefined ? null : <CodePanel request={createHttpRequest(sample, createRequestDraft(sample))} />}
      </div>
    </HomeLayout>
  );
};

export default HomePage;
