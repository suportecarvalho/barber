"use client"

import { Prisma } from "@prisma/client"
import { Avatar, AvatarImage } from "./ui/avatar"
import { AvatarFallback } from "./ui/avatar"
import { Badge } from "./ui/badge"
import { Card, CardContent } from "./ui/card"
import { format, isFuture } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Button } from "./ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog"
import { deleteBooking } from "../_actions/delete-booking"
import { toast } from "sonner"
import { useState } from "react"

interface AdminBookingItemProps {
  booking: Prisma.BookingGetPayload<{
    include: {
      user: {
        select: {
          id: true
          name: true
          email: true
          image: true
        }
      }
      service: {
        include: {
          barbershop: true
        }
      }
    }
  }>
}

const AdminBookingItem = ({ booking }: AdminBookingItemProps) => {
  const { service, user } = booking
  const { barbershop } = service
  const isConfirmed = isFuture(booking.date)
  const [isCancelling, setIsCancelling] = useState(false)

  const handleCancelBooking = async () => {
    try {
      setIsCancelling(true)
      await deleteBooking(booking.id)
      toast.success("Reserva cancelada com sucesso!")
    } catch (error) {
      console.error(error)
      toast.error("Erro ao cancelar reserva. Tente novamente.")
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Avatar>
            {user.image ? (
              <AvatarImage src={user.image} alt={user.name ?? user.email} />
            ) : null}
            <AvatarFallback>
              {(user.name ?? user.email).charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-bold">{user.name ?? "Cliente"}</p>
            <p className="text-xs text-gray-400">{user.email}</p>
            <p className="mt-1 text-xs text-gray-400">
              {barbershop.name} · {service.name} ·{" "}
              {Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(Number(service.price))}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm capitalize">
              {format(booking.date, "EEEE, dd 'de' MMMM", { locale: ptBR })}
            </p>
            <p className="text-sm font-bold">
              {format(booking.date, "HH:mm")}
            </p>
          </div>
          <Badge variant={isConfirmed ? "default" : "secondary"}>
            {isConfirmed ? "Confirmado" : "Finalizado"}
          </Badge>
          {isConfirmed && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  Cancelar
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[90%]">
                <DialogHeader>
                  <DialogTitle>Cancelar esta reserva?</DialogTitle>
                  <DialogDescription>
                    A reserva de {user.name ?? user.email} em{" "}
                    {format(booking.date, "dd/MM 'às' HH:mm", {
                      locale: ptBR,
                    })}{" "}
                    será excluída. Essa ação é irreversível.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary">Voltar</Button>
                  </DialogClose>
                  <Button
                    variant="destructive"
                    onClick={handleCancelBooking}
                    disabled={isCancelling}
                  >
                    Confirmar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default AdminBookingItem
