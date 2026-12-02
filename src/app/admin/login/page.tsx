import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/actions";
import { LoginForm } from "@/components/admin/login-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Acceso administración",
  robots: { index: false },
};

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-night px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-navy/40 p-8">
        <Image
          src="/branding/logo-rg.png"
          alt="Logotipo RG"
          width={72}
          height={72}
          className="mx-auto rounded-full bg-cream/95 p-1 ring-2 ring-gold/70"
        />
        <h1 className="font-outfit mt-6 text-center text-xl font-bold text-cream">
          Panel de <span className="text-gold">administración</span>
        </h1>
        <p className="mt-1 text-center text-sm text-cream/60">Revolution is GOD</p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
