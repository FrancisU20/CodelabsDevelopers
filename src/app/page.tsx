import Link from "next/link";

const HomePage = () => (
  <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 p-6">
    <h1 className="text-3xl font-semibold">Codelabs Developers</h1>
    <p className="text-fd-muted-foreground">Documentación para integrar los productos de Codelabs.</p>
    <Link href="/invoicing" className="font-medium text-fd-primary underline underline-offset-4">
      Codelabs Invoicing
    </Link>
  </main>
);

export default HomePage;
