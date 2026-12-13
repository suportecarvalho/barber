import { MenuIcon, ScissorsIcon } from "lucide-react"
import { MAIN_BARBERSHOP_NAME } from "../_constants/barbershop"
import Link from "next/link"

import { Card, CardContent } from "./ui/card"
import SidebarSheet from "./sidebar-sheet"
import { Sheet, SheetTrigger } from "./ui/sheet"
import { Button } from "./ui/button"
import { Navbar } from "./navbar"

const Header = () => {
  return (
    <Card className="w-full rounded-none rounded-bl-xl rounded-br-xl">
      <CardContent className="mx-auto flex max-w-[1180px] flex-row items-center justify-between p-5">
        <Link href="/" className="flex items-center gap-2">
          <ScissorsIcon className="text-primary" size={22} />
          <span className="max-w-[180px] truncate text-lg font-bold sm:max-w-none">
            {MAIN_BARBERSHOP_NAME}
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <Navbar />
          <Sheet>
            <SheetTrigger asChild>
              <Button size={"icon"} variant={"outline"}>
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SidebarSheet />
          </Sheet>
        </div>
      </CardContent>
    </Card>
  )
}

export default Header
