"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Swords, Trophy, User } from "lucide-react"
import { cn } from "@/lib/utils"

const items = [
  { href: "/home", label: "الرئيسية", icon: Home },
  { href: "/matches", label: "المباريات", icon: Swords },
  { href: "/leaderboard", label: "الترتيب", icon: Trophy },
  { href: "/profile", label: "حسابي", icon: User },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 backdrop-blur-lg">
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/")
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-1 flex-col items-center gap-1 py-2.5"
            >
              <span
                className={cn(
                  "flex size-11 items-center justify-center rounded-2xl transition-all",
                  active ? "gradient-cyan glow-cyan text-background" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.6 : 2} />
              </span>
              <span
                className={cn(
                  "text-[11px] font-semibold transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
