import { getServerSession } from "next-auth"
import type { Role } from "@prisma/client"
import { authOptions } from "./auth"
import { db } from "./prisma"
import { getEffectiveRole, isAdminRole } from "./roles"

export interface AdminUser {
  id: string
  name: string | null
  email: string
  image: string | null
  role: Role
}

/**
 * Usuário logado com o papel efetivo resolvido (banco + MASTER_ADMIN_EMAILS).
 * Retorna null quando não há sessão válida.
 */
export const getCurrentUser = async (): Promise<AdminUser | null> => {
  const session = await getServerSession(authOptions)
  if (!session?.user) return null

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sessionUserId = (session.user as any).id as string | undefined
  if (!sessionUserId) return null

  const user = await db.user.findUnique({
    where: { id: sessionUserId },
    select: { id: true, name: true, email: true, image: true, role: true },
  })
  if (!user) return null

  return { ...user, role: getEffectiveRole(user.email, user.role) }
}

/** Usuário logado somente se for MASTER ou dono de barbearia. */
export const getAdminUser = async (): Promise<AdminUser | null> => {
  const user = await getCurrentUser()
  if (!user || !isAdminRole(user.role)) return null
  return user
}

export const canAccessBarbershop = (
  user: AdminUser,
  barbershopOwnerId: string | null | undefined,
): boolean => {
  if (user.role === "MASTER") return true
  return user.role === "BARBERSHOP_OWNER" && barbershopOwnerId === user.id
}

/**
 * Agendamentos visíveis para o admin:
 * - MASTER: todos, de todas as barbearias
 * - BARBERSHOP_OWNER: apenas os das barbearias cujo ownerId é o usuário
 */
export const getAdminBookings = async (admin: AdminUser) => {
  return db.booking.findMany({
    where:
      admin.role === "MASTER"
        ? undefined
        : { service: { barbershop: { ownerId: admin.id } } },
    include: {
      user: {
        select: { id: true, name: true, email: true, image: true },
      },
      service: {
        include: {
          barbershop: true,
        },
      },
    },
    orderBy: { date: "asc" },
  })
}
