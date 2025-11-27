"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuthStore, useThemeStore } from "@/lib/store"
import { cn } from "@/lib/utils"

export function Header() {
  const pathname = usePathname()
  const user = useAuthStore((state) => state.user)
  const theme = useThemeStore((state) => state.theme)

  const navItems = [
    { href: "/", label: "Rechercher" },
    { href: "/trips/new", label: "Publier" },
    { href: "/my-trips", label: "Vos trajets" },
    { href: "/messages", label: "Messages" },
  ]

  return (
    <header className={cn(
      "hidden lg:block sticky top-0 z-50 w-full border-b",
      theme === "dark" ? "bg-white text-black" : "bg-black text-white"
    )}>
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-2xl font-medium">
            Kovo
          </Link>

          <nav className="flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  pathname === item.href
                    ? theme === "dark" ? "text-black" : "text-white"
                    : theme === "dark" ? "text-gray-600 hover:text-black" : "text-gray-400 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <Link href="/profile">
              <Avatar className="cursor-pointer">
                <AvatarImage src={user.avatar} alt={user.first_name} />
                <AvatarFallback className={theme === "dark" ? "bg-gray-200 text-black" : "bg-gray-700 text-white"}>
                  {user.first_name[0]}{user.last_name[0]}
                </AvatarFallback>
              </Avatar>
            </Link>
          )}

          {!user && (
            <div className="flex items-center gap-6">
              <Link
                href="/login"
                className={cn(
                  "text-sm font-medium transition-colors",
                  theme === "dark" ? "text-black hover:text-gray-600" : "text-white hover:text-gray-300"
                )}
              >
                Connexion
              </Link>
              <Button
                asChild
                className={theme === "dark" ? "bg-black text-white hover:bg-gray-800" : "bg-white text-black hover:bg-gray-200"}
              >
                <Link href="/register">Inscription</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
