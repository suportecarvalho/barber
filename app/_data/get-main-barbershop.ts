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

  try {
    const byName = await db.barbershop.findFirst({
      where: { name: MAIN_BARBERSHOP_NAME },
      include,
    })
    if (byName) return byName

    return await db.barbershop.findFirst({
      orderBy: { createdAt: "asc" },
      include,
    })
  } catch (error) {
    // Ex.: DATABASE_URL ausente/inválida ou banco fora do ar em produção.
    // Retorna null para a home exibir a tela de configuração em vez de erro 500.
    console.error("[getMainBarbershop] falha ao consultar o banco:", error)
    return null
  }
}
