"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, createSessionToken, verifySessionToken } from "@/lib/auth/session";
import { authenticate } from "@/lib/auth/users";

export type LoginResult = { ok: false; error: string } | { ok: true };

export async function login(formData: FormData): Promise<LoginResult> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, error: "Introduce tu correo y contraseña" };
  }

  const user = authenticate(email, password);
  if (!user) {
    return { ok: false, error: "Credenciales incorrectas" };
  }

  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken({ email: user.email, name: user.name, role: user.role }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 12 * 3600,
  });

  redirect("/admin");
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function getSession() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}
