export type Role = "SUPERADMIN" | "GESTOR" | "ACCESO";

export type AdminUser = {
  email: string;
  name: string;
  role: Role;
  password: string;
};

export const MOCK_ADMIN_USERS: AdminUser[] = [
  { email: "admin@revolutionisgod.es", name: "Superadmin", role: "SUPERADMIN", password: "dev-admin-2026" },
  { email: "gestor@revolutionisgod.es", name: "Gestor de eventos", role: "GESTOR", password: "dev-gestor-2026" },
  { email: "acceso@revolutionisgod.es", name: "Control de acceso", role: "ACCESO", password: "dev-acceso-2026" },
];

export function authenticate(email: string, password: string): AdminUser | null {
  const user = MOCK_ADMIN_USERS.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!user || user.password !== password) return null;
  return user;
}
