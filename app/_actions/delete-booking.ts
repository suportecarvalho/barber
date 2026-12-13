"use server"

import { revalidatePath } from "next/cache"
import { db } from "../_lib/prisma"
import { canAccessBarbershop, getCurrentUser } from "../_lib/admin"

export const deleteBooking = async (bookingId: string) => {
  const currentUser = await getCurrentUser()
  if (!currentUser) {
    throw new Error("Usuário não autenticado")
  }

  const booking = await db.booking.findUnique({
    where: { id: bookingId },
    include: {
      service: {
        include: {
          barbershop: { select: { ownerId: true } },
        },
      },
    },
  })
  if (!booking) {
    throw new Error("Agendamento não encontrado")
  }

  const isBookingOwner = booking.userId === currentUser.id
  const isAuthorizedAdmin = canAccessBarbershop(
    currentUser,
    booking.service.barbershop.ownerId,
  )
  if (!isBookingOwner && !isAuthorizedAdmin) {
    throw new Error("Sem permissão para cancelar este agendamento")
  }

  await db.booking.delete({
    where: {
      id: bookingId,
    },
  })
  revalidatePath("/bookings")
  revalidatePath("/admin/agendamentos")
  revalidatePath("/")
}
