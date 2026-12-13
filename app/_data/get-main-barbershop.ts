"use server"

import { db } from "../_lib/prisma"
import { MAIN_BARBERSHOP_NAME } from "../_constants/barbershop"

/**
 * Busca a única barbearia exibida pelo sistema.
 * Procura por MAIN_BARBERSHOP_NAME; se não encontrar, usa a barbearia
 * mais antiga do banco como fallback.
 */
export const getMainBarbershop = async () => {
  const include = {
    services: true,
    ratings: true,
  } as const

  const byName = await db.barbershop.findFirst({
    where: { name: MAIN_BARBERSHOP_NAME },
    include,
  })
  if (byName) return byName

  return db.barbershop.findFirst({
    orderBy: { createdAt: "asc" },
    include,
  })
}
