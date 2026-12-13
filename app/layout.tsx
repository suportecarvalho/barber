import type { Metadata } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { Toaster } from "sonner"
import Footer from "./_components/footer"
import AuthProvider from "./_providers/auth"
import { MAIN_BARBERSHOP_NAME } from "./_constants/barbershop"

// Fonte auto-hospedada (subset latin variável 200-1000): evita que o build
// dependa de buscar o Google Fonts em tempo de compilação (falhava na Vercel).
const nunito = localFont({
  src: "./fonts/Nunito-Variable.woff2",
  weight: "200 1000",
  variable: "--font-nunito",
  display: "swap",
})

export const metadata: Metadata = {
  title: MAIN_BARBERSHOP_NAME,
  description: `Agende seu horário na ${MAIN_BARBERSHOP_NAME} em menos de 1 minuto`,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${nunito.variable} antialiased`}>
        <AuthProvider>
          <div className="flex h-full flex-col">
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  )
}
