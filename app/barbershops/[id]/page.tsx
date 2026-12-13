import { redirect } from "next/navigation"

/**
 * Modelo de barbearia única: não há mais páginas por barbearia.
 * Links antigos de detalhes redirecionam para a home da barbearia principal.
 */
const BarbershopPage = () => {
  redirect("/")
}

export default BarbershopPage
