import { describe, it, expect } from "vitest";
import { createSessionToken, verifySessionToken, SESSION_COOKIE } from "@/lib/auth/session";
import { authenticate } from "@/lib/auth/users";

describe("sesión", () => {
  it("crea y verifica un token válido", () => {
    const token = createSessionToken({ email: "admin@revolutionisgod.es", name: "Admin", role: "SUPERADMIN" });
    const session = verifySessionToken(token);
    expect(session?.role).toBe("SUPERADMIN");
    expect(session?.email).toBe("admin@revolutionisgod.es");
  });

  it("rechaza tokens manipulados o inexistentes", () => {
    const token = createSessionToken({ email: "x@x.es", name: "X", role: "ACCESO" });
    expect(verifySessionToken(token.slice(0, -3) + "abc")).toBeNull();
    expect(verifySessionToken(undefined)).toBeNull();
    expect(verifySessionToken("no-es-un-token")).toBeNull();
  });
});

describe("autenticación admin", () => {
  it("valida credenciales correctas", () => {
    const user = authenticate("info@revolutionisgood.es", "RevolutionIsGod");
    expect(user?.role).toBe("SUPERADMIN");
  });

  it("rechaza credenciales incorrectas", () => {
    expect(authenticate("info@revolutionisgood.es", "mala")).toBeNull();
    expect(authenticate("nadie@revolutionisgod.es", "RevolutionIsGod")).toBeNull();
  });

  it("cookie de sesión tiene nombre constante", () => {
    expect(SESSION_COOKIE).toBe("rig_admin_session");
  });
});
