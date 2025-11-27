"use client"

import { Search, Plus, Car, MessageSquare, User } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useThemeStore } from "@/lib/store"

const navItems = [
  { href: "/", icon: Search, label: "Rechercher" },
  { href: "/trips/new", icon: Plus, label: "Publier" },
  { href: "/my-trips", icon: Car, label: "Trajets" },
  { href: "/messages", icon: MessageSquare, label: "Messages" },
  { href: "/profile", icon: User, label: "Profil" },
]

export function BottomNav() {
  const pathname = usePathname()
  const theme = useThemeStore((state) => state.theme)

  return (
    <nav className={cn(
      "lg:hidden fixed bottom-0 left-0 right-0 border-t safe-bottom z-50",
      theme === "dark" ? "bg-white text-black" : "bg-black text-white"
    )}>
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors",
                isActive
                  ? theme === "dark" ? "text-black" : "text-white"
                  : theme === "dark" ? "text-gray-600 hover:text-black" : "text-gray-400 hover:text-white"
              )}
            >
              <Icon className="size-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
