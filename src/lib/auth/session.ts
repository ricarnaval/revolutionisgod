import { createHmac, timingSafeEqual } from "crypto";

const COOKIE_NAME = "rig_admin_session";
const SESSION_HOURS = 12;

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET ?? "dev-only-secret-cambiar-en-produccion";
}

export type SessionPayload = {
  email: string;
  name: string;
  role: "SUPERADMIN" | "GESTOR" | "ACCESO";
  exp: number;
};

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(data: Omit<SessionPayload, "exp">): string {
  const payload: SessionPayload = {
    ...data,
    exp: Date.now() + SESSION_HOURS * 3600_000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded);
  if (
    expected.length !== signature.length ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  ) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString()) as SessionPayload;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = COOKIE_NAME;
