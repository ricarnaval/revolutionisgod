import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";

export default function Page() {
  return (
    <>
      <Header />
      <main className="flex-1 px-4 py-20 sm:px-6">
        <h1 className="font-marker text-4xl text-gold">Política de privacidad</h1>
        <p className="mt-4 max-w-2xl text-cream/75">Sección en construcción. Llegará en las próximas fases del proyecto.</p>
      </main>
      <Footer />
    </>
  );
}
