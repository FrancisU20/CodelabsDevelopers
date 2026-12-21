import Link from "next/link";

const NotFoundPage = () => (
  <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 p-6">
    <h1 className="text-3xl font-semibold">No encontramos esta página</h1>
    <Link href="/invoicing" className="font-medium text-fd-primary underline underline-offset-4">
      Volver a la documentación
    </Link>
  </main>
);

export default NotFoundPage;
