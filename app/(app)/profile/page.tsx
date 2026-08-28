"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"
import { useProfile } from "@/components/profile-provider"
import { AppHeader } from "@/components/app-header"
import { WalletDialog } from "@/components/wallet-dialog"
import { formatUSD, BADGES } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import type { Transaction } from "@/lib/types"
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Copy,
  Gift,
  LogOut,
  Medal,
  Swords,
  Trophy,
  Check,
  Shield,
} from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

const supabase = createClient()

const TXN_META: Record<string, { label: string; sign: string; className: string }> = {
  charge: { label: "شحن", sign: "+", className: "text-neon-green" },
  withdraw: { label: "سحب", sign: "-", className: "text-neon-gold" },
  win: { label: "ربح مباراة", sign: "+", className: "text-neon-green" },
  loss: { label: "خسارة مباراة", sign: "", className: "text-muted-foreground" },
  referral: { label: "مكافأة إحالة", sign: "+", className: "text-neon-green" },
  stake_hold: { label: "رهان محجوز", sign: "", className: "text-accent" },
  refund: { label: "استرجاع", sign: "+", className: "text-neon-green" },
}

export default function ProfilePage() {
  const { profile } = useProfile()
  const router = useRouter()
  const [copied, setCopied] = useState(false)

  const { data: txns } = useSWR(
    profile ? `txns-${profile.id}` : null,
    async () => {
      const { data } = await supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30)
      return (data ?? []) as Transaction[]
    },
    { refreshInterval: 6000 },
  )

  if (!profile) return null

  const badge = BADGES[profile.badge] ?? BADGES.bronze
  const xpInLevel = profile.xp % 200
  const referralUrl =
    typeof window !== "undefined" ? `${window.location.origin}/auth/sign-up?ref=${profile.referral_code}` : ""

  async function copyReferral() {
    await navigator.clipboard.writeText(referralUrl)
    setCopied(true)
    toast.success("تم نسخ رابط الإحالة")
    setTimeout(() => setCopied(false), 2000)
  }

  async function logout() {
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  return (
    <div>
      <AppHeader title="حسابي" />

      <div className="space-y-6 p-5">
        {/* Profile card */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="gradient-magenta glow-magenta flex size-16 items-center justify-center rounded-3xl font-mono text-2xl font-extrabold text-white">
              {profile.username.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-extrabold">{profile.username}</h2>
              <p className="font-mono text-xs text-muted-foreground">ID: {profile.account_id}</p>
              <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}>
                <Medal className="size-3" /> {badge.label}
              </span>
            </div>
          </div>

          {/* XP bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-bold">المستوى {profile.level}</span>
              <span className="font-mono text-muted-foreground">{xpInLevel}/200 XP</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-secondary">
              <div className="gradient-cyan h-full rounded-full" style={{ width: `${(xpInLevel / 200) * 100}%` }} />
            </div>
          </div>

          {/* W/L */}
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <Stat icon={<Trophy className="size-4 text-neon-gold" />} value={profile.wins} label="فوز" />
            <Stat icon={<Swords className="size-4 text-accent" />} value={profile.losses} label="خسارة" />
            <Stat
              icon={<Medal className="size-4 text-primary" />}
              value={profile.wins + profile.losses}
              label="مباريات"
            />
          </div>
        </div>

        {/* Wallet actions */}
        <div className="grid grid-cols-2 gap-4">
          <WalletDialog
            mode="charge"
            trigger={
              <Button className="gradient-green glow-cyan h-14 rounded-3xl text-base font-bold text-black">
                <ArrowDownToLine className="mr-1 size-5" /> شحن
              </Button>
            }
          />
          <WalletDialog
            mode="withdraw"
            trigger={
              <Button className="gradient-gold h-14 rounded-3xl text-base font-bold text-black">
                <ArrowUpFromLine className="mr-1 size-5" /> سحب
              </Button>
            }
          />
        </div>

        {/* Admin link */}
        {profile.is_admin && (
          <Button
            asChild
            variant="outline"
            className="h-12 w-full rounded-2xl border-accent/50 bg-transparent font-bold text-accent"
          >
            <Link href="/admin">
              <Shield className="mr-1 size-5" /> لوحة تحكم الأدمين
            </Link>
          </Button>
        )}

        {/* Referral */}
        <section className="rounded-3xl border border-neon-green/30 bg-card p-5 shadow-lg">
          <h3 className="flex items-center gap-2 font-bold">
            <Gift className="size-5 text-neon-green" /> ادعُ صديقاً واربح 5$
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            تربح أنت وصديقك 5$ فور تسجيله عبر رابطك الخاص.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 truncate rounded-2xl border border-border bg-secondary px-3 py-2.5 font-mono text-xs text-muted-foreground">
              {referralUrl}
            </div>
            <Button
              onClick={copyReferral}
              size="icon"
              className="gradient-green size-11 shrink-0 rounded-2xl text-black"
            >
              {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
            </Button>
          </div>
        </section>

        {/* Transactions */}
        <section className="space-y-3">
          <h3 className="text-base font-bold">سجل المعاملات</h3>
          {txns && txns.length > 0 ? (
            <div className="space-y-2">
              {txns.map((t) => {
                const meta = TXN_META[t.type] ?? { label: t.type, sign: "", className: "" }
                return (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-2xl border border-border bg-card p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold">{meta.label}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(t.created_at).toLocaleDateString("ar")} ·{" "}
                        <StatusBadge status={t.status} />
                      </p>
                    </div>
                    <span className={`font-mono text-sm font-bold ${meta.className}`}>
                      {meta.sign}
                      {formatUSD(Math.abs(t.amount))}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
              لا توجد معاملات بعد.
            </p>
          )}
        </section>

        <Button
          onClick={logout}
          variant="ghost"
          className="h-12 w-full rounded-2xl text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="mr-1 size-5" /> تسجيل الخروج
        </Button>
      </div>
    </div>
  )
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-secondary p-3">
      <div className="flex justify-center">{icon}</div>
      <p className="mt-1 font-mono text-lg font-extrabold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    pending: { label: "قيد المراجعة", className: "text-neon-gold" },
    approved: { label: "مقبول", className: "text-neon-green" },
    rejected: { label: "مرفوض", className: "text-destructive" },
    completed: { label: "مكتمل", className: "text-muted-foreground" },
  }
  const s = map[status] ?? map.completed
  return <span className={s.className}>{s.label}</span>
}
