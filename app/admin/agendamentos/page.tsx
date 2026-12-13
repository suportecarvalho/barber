import { notFound } from "next/navigation"
import Header from "../../_components/header"
import AdminBookingItem from "../../_components/admin-booking-item"
import { Badge } from "../../_components/ui/badge"
import { getAdminBookings, getAdminUser } from "../../_lib/admin"

const AdminBookingsPage = async () => {
  const admin = await getAdminUser()
  if (!admin) {
    return notFound()
  }

  const bookings = await getAdminBookings(admin)
  const now = new Date()
  const confirmedBookings = bookings.filter((booking) => booking.date >= now)
  const concludedBookings = bookings.filter((booking) => booking.date < now)

  const barbershopNames = Array.from(
    new Set(bookings.map((booking) => booking.service.barbershop.name)),
  )

  return (
    <>
      <Header />
      <div className="mx-auto max-w-[1200px] space-y-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold lg:text-2xl">
            Agendamentos dos clientes
          </h1>
          <Badge variant="secondary">
            {admin.role === "MASTER" ? "Admin master" : "Dono de barbearia"}
          </Badge>
        </div>
        <p className="text-sm text-gray-400">
          {admin.role === "MASTER"
            ? `Todas as barbearias${barbershopNames.length ? `: ${barbershopNames.join(", ")}` : ""}`
            : barbershopNames.length
              ? `Suas barbearias: ${barbershopNames.join(", ")}`
              : "Você ainda não é dono de nenhuma barbearia cadastrada."}
        </p>

        {bookings.length === 0 && (
          <p className="text-gray-400">
            Nenhum agendamento encontrado para você.
          </p>
        )}

        {confirmedBookings.length > 0 && (
          <>
            <h2 className="mb-3 mt-6 text-xs font-bold uppercase text-gray-400 lg:text-sm">
              Confirmados ({confirmedBookings.length})
            </h2>
            <div className="space-y-3">
              {confirmedBookings.map((booking) => (
                <AdminBookingItem
                  key={booking.id}
                  booking={JSON.parse(JSON.stringify(booking))}
                />
              ))}
            </div>
          </>
        )}

        {concludedBookings.length > 0 && (
          <>
            <h2 className="mb-3 mt-6 text-xs font-bold uppercase text-gray-400 lg:text-sm">
              Finalizados ({concludedBookings.length})
            </h2>
            <div className="space-y-3">
              {concludedBookings.map((booking) => (
                <AdminBookingItem
                  key={booking.id}
                  booking={JSON.parse(JSON.stringify(booking))}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}

export default AdminBookingsPage
