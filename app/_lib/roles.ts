import type { Role } from "@prisma/client"

export type { Role }

/**
 * E-mails com acesso MASTER definidos em MASTER_ADMIN_EMAILS (separados por vírgula).
 * Serve como bootstrap do primeiro admin master, sem precisar editar o banco:
 * basta logar com Google usando um desses e-mails. O papel persistido no banco
 * (User.role) continua valendo para os demais casos.
 */
export const getMasterEmails = (): string[] => {
  const raw = process.env.MASTER_ADMIN_EMAILS ?? ""
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export const getEffectiveRole = (
  email: string | null | undefined,
  dbRole: Role | null | undefined,
): Role => {
  if (email && getMasterEmails().includes(email.toLowerCase())) {
    return "MASTER"
  }
  return dbRole ?? "CLIENT"
}

export const isAdminRole = (role: Role | null | undefined): boolean =>
  role === "MASTER" || role === "BARBERSHOP_OWNER"
