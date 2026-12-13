/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "next/image"
import Link from "next/link"
import { getServerSession } from "next-auth"
import { MapPinIcon, StarIcon } from "lucide-react"

import { authOptions } from "./_lib/auth"
import { getMainBarbershop } from "./_data/get-main-barbershop"
import { getConfirmedBookings } from "./_data/get-confirmed-bookings"

import Header from "./_components/header"
import { BarbershopInfo } from "./_components/barbershop-info"
import PhoneItem from "./_components/phone-item"
import ServiceItem from "./_components/service-item"
import BookingItem from "./_components/booking-item"
import RatingForm from "./_components/rating-form"
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "./_components/ui/table"
import { Button } from "./_components/ui/button"

// A home consulta o banco em runtime; não pré-renderizar no build
// (evita exigir DATABASE_URL já configurada durante o deploy na Vercel).
export const dynamic = "force-dynamic"

const OPENING_HOURS: Array<[string, string]> = [
  ["Segunda", "08:00 - 18:00"],
  ["Terça-feira", "08:00 - 18:00"],
  ["Quarta-feira", "08:00 - 18:00"],
  ["Quinta-feira", "08:00 - 18:00"],
  ["Sexta-feira", "08:00 - 18:00"],
  ["Sábado", "08:00 - 18:00"],
  ["Domingo", "Fechado"],
]

const Home = async () => {
  const barbershop = await getMainBarbershop()

  if (!barbershop) {
    // Diagnóstico de configuração (apenas presença das variáveis, sem valores)
    const envStatus = [
      ["DATABASE_URL", Boolean(process.env.DATABASE_URL)],
      ["NEXT_AUTH_SECRET", Boolean(process.env.NEXT_AUTH_SECRET)],
      ["GOOGLE_CLIENT_ID", Boolean(process.env.GOOGLE_CLIENT_ID)],
      ["GOOGLE_CLIENT_SECRET", Boolean(process.env.GOOGLE_CLIENT_SECRET)],
    ] as const

    return (
      <div>
        <Header />
        <div className="mx-auto max-w-[640px] space-y-4 p-5">
          <h1 className="text-xl font-bold">
            Sistema ainda não configurado
          </h1>
          <p className="text-sm text-gray-400">
            Nenhuma barbearia foi encontrada. Verifique as variáveis de
            ambiente na Vercel e confirme se o banco está acessível e se as
            migrations + seed já foram executados:
          </p>
          <ul className="space-y-2 rounded-lg bg-card p-4 text-sm">
            {envStatus.map(([name, ok]) => (
              <li key={name} className="flex items-center justify-between">
                <code>{name}</code>
                <span className={ok ? "text-green-400" : "text-red-400"}>
                  {ok ? "definida" : "FALTANDO"}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-gray-400">
            Se todas estiverem definidas, confira a conexão com o banco e rode{" "}
            <code>npx prisma migrate deploy</code> e{" "}
            <code>npx prisma db seed</code> usando a URL do banco online.
          </p>
        </div>
      </div>
    )
  }

  let session = null
  try {
    session = await getServerSession(authOptions)
  } catch (error) {
    console.error("[Home] falha ao obter sessão:", error)
  }

  let confirmedBookings: Awaited<ReturnType<typeof getConfirmedBookings>> = []
  try {
    confirmedBookings = (await getConfirmedBookings()).filter(
      (booking) => booking.service.barbershopId === barbershop.id,
    )
  } catch (error) {
    console.error("[Home] falha ao buscar agendamentos:", error)
  }

  const ratings: { score: number; userId: string; comment?: string }[] =
    (barbershop.ratings ?? []) as any
  const ratingCount = ratings.length
  const average = ratingCount
    ? ratings.reduce((acc: number, r: any) => acc + (r.score ?? 0), 0) /
      ratingCount
    : 0
  const averageDisplay = average ? average.toFixed(1).replace(".", ",") : "0,0"
  const userId = (session?.user as any)?.id as string | undefined
  const userRating = ratings.find((r) => r.userId === userId)

  return (
    <div>
      <Header />

      <div className="relative h-[250px] w-full md:h-[420px]">
        <Image
          alt={`Foto da ${barbershop.name}`}
          src={barbershop.imageUrl}
          fill
          className="object-cover"
        />
      </div>

      <div className="w-full md:m-auto md:w-[1146px] md:max-w-[96%] lg:flex lg:gap-10">
        <div className="flex-1">
          <div className="border-b border-solid p-5 md:px-0 lg:border-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold lg:text-3xl">
                  {barbershop.name}
                </h1>
                <p className="mt-1 flex items-center gap-1 text-sm text-gray-400">
                  <MapPinIcon size={16} />
                  {barbershop.address}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-lg bg-card px-5 py-3">
                <StarIcon className="fill-primary text-primary" size={18} />
                <p className="text-sm font-bold lg:text-xl">
                  {averageDisplay}
                </p>
                <p className="text-sm text-gray-400">
                  ({ratingCount} avaliações)
                </p>
              </div>
            </div>

            {session ? (
              <div className="mt-3 lg:w-auto">
                <RatingForm
                  barbershopId={barbershop.id}
                  initialScore={userRating?.score ?? null}
                  initialComment={userRating?.comment ?? null}
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-2 border-b border-solid p-5 md:px-0 lg:hidden">
            <h2 className="text-xs font-bold uppercase text-gray-400">
              Sobre nós
            </h2>
            <p className="text-sm text-justify text-gray-400">
              {barbershop.description}
            </p>
          </div>

          {confirmedBookings.length > 0 && (
            <div className="space-y-3 border-b border-solid p-5 md:px-0 lg:border-0">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase text-gray-400 lg:text-sm">
                  Seus próximos agendamentos
                </h2>
                <Button variant="link" size="sm" asChild>
                  <Link href="/bookings">Ver todos</Link>
                </Button>
              </div>
              <div className="space-y-3">
                {confirmedBookings.map((booking) => (
                  <BookingItem
                    key={booking.id}
                    booking={JSON.parse(JSON.stringify(booking))}
                  />
                ))}
              </div>
            </div>
          )}

          <div
            id="servicos"
            className="scroll-mt-6 space-y-3 border-b border-solid p-5 md:px-0 lg:border-0"
          >
            <h2 className="text-xs font-bold uppercase text-gray-400 lg:text-sm">
              Serviços
            </h2>

            <div className="space-y-3 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
              {barbershop.services.map((service: any) => (
                <ServiceItem
                  key={service.id}
                  service={JSON.parse(JSON.stringify(service))}
                  barbershop={JSON.parse(JSON.stringify(barbershop))}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[32%] lg:rounded-lg lg:bg-card lg:p-5">
          <div className="hidden lg:block">
            <BarbershopInfo barbershop={barbershop} />
          </div>

          <div className="hidden space-y-3 p-5 md:px-0 lg:block">
            <h2 className="text-xs font-bold uppercase text-white">
              Sobre Nós
            </h2>
            <p className="text-xs text-justify text-sm text-gray-500">
              {barbershop.description}
            </p>
          </div>

          <div className="space-y-3 p-5 md:px-0">
            <h2 className="text-xs font-bold uppercase text-gray-400 lg:text-sm lg:text-white">
              Contato
            </h2>
            {barbershop.phones.map((phone: any, index: number) => (
              <PhoneItem key={index} phone={phone} />
            ))}
          </div>

          <div className="hidden border-y border-solid py-3 lg:block">
            <Table>
              <TableBody>
                {OPENING_HOURS.map(([day, hours]) => (
                  <TableRow
                    key={day}
                    className="hover:bg-0 border-0"
                  >
                    <TableCell className="px-0 py-1.5 text-sm text-gray-500">
                      {day}
                    </TableCell>
                    <TableCell className="px-0 py-1.5 text-right text-sm">
                      {hours}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
