"use client"

import { useProfile } from "@/components/profile-provider"
import { formatUSD, BADGES } from "@/lib/constants"
import { Wallet } from "lucide-react"
import Link from "next/link"

export function AppHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { profile } = useProfile()
  const badge = BADGES[profile?.badge ?? "bronze"] ?? BADGES.bronze

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-border bg-background/85 px-5 py-4 backdrop-blur-lg">
      <div className="min-w-0">
        <h1 className="truncate font-mono text-lg font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <Link
        href="/profile"
        className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2"
      >
        <Wallet className="size-4 text-neon-green" />
        <span className="font-mono text-sm font-bold text-neon-green">{formatUSD(profile?.balance)}</span>
      </Link>
    </header>
  )
}
