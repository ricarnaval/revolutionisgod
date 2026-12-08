import { Suspense } from "react";
import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { CountdownTicket } from "@/components/landing/countdown-ticket";
import { Footer } from "@/components/landing/footer";
import { getFeaturedEvent } from "@/lib/events";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl px-4 py-16">
              <div className="h-96 animate-pulse rounded-2xl bg-cream/10" />
            </div>
          }
        >
          <FeaturedTicket />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function FeaturedTicket() {
  const featured = await getFeaturedEvent();
  return featured ? (
    <CountdownTicket event={featured} />
  ) : (
    <section className="px-4 py-16 text-center">
      <p className="font-marker mx-auto max-w-xl rounded-2xl border border-white/10 bg-plum/20 p-8 text-2xl text-cream/80">
        ¡Pronto anunciaremos nuestra próxima gran fiesta! ✨
      </p>
    </section>
  );
}
