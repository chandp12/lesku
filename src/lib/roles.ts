export type Role = "ADMIN" | "TEACHER" | "PARENT";

export const roleHome: Record<Role, string> = {
  ADMIN: "/dashboard/admin",
  TEACHER: "/dashboard/guru",
  PARENT: "/dashboard/orang-tua",
};

export const roleLabel: Record<Role, string> = { ADMIN: "Admin", TEACHER: "Guru Mitra", PARENT: "Orang Tua" };

export function roleFromPath(pathname: string): Role | null {
  if (pathname.startsWith("/dashboard/admin")) return "ADMIN";
  if (pathname.startsWith("/dashboard/guru")) return "TEACHER";
  if (pathname.startsWith("/dashboard/orang-tua")) return "PARENT";
  return null;
}
