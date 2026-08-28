"use client"

import Link from "next/link"
import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"
import { useProfile } from "@/components/profile-provider"
import { AppHeader } from "@/components/app-header"
import { formatUSD } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Swords, Wallet, TrendingUp, Trophy, Clock, Users, Flame } from "lucide-react"

const supabase = createClient()

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return "الآن"
  if (m < 60) return `منذ ${m} د`
  const h = Math.floor(m / 60)
  if (h < 24) return `منذ ${h} س`
  return `منذ ${Math.floor(h / 24)} يوم`
}

export default function HomePage() {
  const { profile } = useProfile()

  const { data: rooms } = useSWR("recent-rooms", async () => {
    const { data } = await supabase
      .from("matches")
      .select("id, match_id, game, stake, created_at, player1:player1_id(username)")
      .eq("status", "waiting")
      .order("created_at", { ascending: false })
      .limit(5)
    return data ?? []
  }, { refreshInterval: 5000 })

  const { data: results } = useSWR("recent-results", async () => {
    const { data } = await supabase
      .from("matches")
      .select(
        "id, match_id, game, stake, created_at, winner:winner_id(username), p1:player1_id(username), p2:player2_id(username)",
      )
      .eq("status", "completed")
      .order("created_at", { ascending: false })
      .limit(8)
    return data ?? []
  }, { refreshInterval: 8000 })

  return (
    <div>
      <AppHeader title="الرئيسية" subtitle={`أهلاً، ${profile?.username ?? "لاعب"}`} />

      <div className="space-y-6 p-5">
        {/* Find opponent CTA */}
        <Button
          asChild
          className="gradient-cyan glow-cyan h-16 w-full rounded-3xl text-lg font-extrabold text-background hover:opacity-90"
        >
          <Link href="/matches">
            <Swords className="mr-1 size-6" strokeWidth={2.6} />
            بحث عن خصم
          </Link>
        </Button>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="gradient-green flex flex-col gap-1 rounded-3xl p-5 text-black shadow-xl">
            <Wallet className="size-6" />
            <span className="mt-1 text-xs font-semibold opacity-80">رصيد الحساب</span>
            <span className="font-mono text-2xl font-extrabold">{formatUSD(profile?.balance)}</span>
          </div>
          <div className="gradient-gold flex flex-col gap-1 rounded-3xl p-5 text-black shadow-xl">
            <TrendingUp className="size-6" />
            <span className="mt-1 text-xs font-semibold opacity-80">إجمالي الأرباح</span>
            <span className="font-mono text-2xl font-extrabold">{formatUSD(profile?.total_earnings)}</span>
          </div>
        </div>

        {/* Recently created rooms */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Flame className="size-5 text-accent" />
              غرف منشأة حديثاً
            </h2>
            <Link href="/matches" className="text-xs font-semibold text-primary">
              عرض الكل
            </Link>
          </div>
          {rooms && rooms.length > 0 ? (
            <div className="space-y-3">
              {rooms.map((r: any) => (
                <Link
                  key={r.id}
                  href="/matches"
                  className="flex items-center justify-between rounded-3xl border border-border bg-card p-4 shadow-lg transition-colors active:bg-secondary"
                >
                  <div className="flex items-center gap-3">
                    <span className="gradient-cyan flex size-11 items-center justify-center rounded-2xl text-background">
                      <Users className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold">{r.player1?.username ?? "لاعب"}</p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" /> {r.game} · {timeAgo(r.created_at)}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-extrabold text-neon-green">{formatUSD(r.stake)}</span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyRow text="لا توجد غرف مفتوحة حالياً — كن أول من ينشئ تحدياً!" />
          )}
        </section>

        {/* Results feed */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Trophy className="size-5 text-neon-gold" />
            نتائج جميع المنافسين
          </h2>
          {results && results.length > 0 ? (
            <div className="space-y-3">
              {results.map((m: any) => (
                <div
                  key={m.id}
                  className="rounded-3xl border border-border bg-card p-4 shadow-lg"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      #{m.match_id}
                    </span>
                    <span className="text-xs text-muted-foreground">{m.game}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold">{m.p1?.username ?? "لاعب"}</span>
                    <span className="font-mono text-xs text-muted-foreground">VS</span>
                    <span className="font-semibold">{m.p2?.username ?? "لاعب"}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                    <span className="flex items-center gap-1 text-xs font-bold text-neon-gold">
                      <Trophy className="size-3.5" /> الفائز: {m.winner?.username ?? "—"}
                    </span>
                    <span className="font-mono text-xs font-bold text-neon-green">{formatUSD(m.stake * 2)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyRow text="لا توجد نتائج بعد." />
          )}
        </section>
      </div>
    </div>
  )
}

function EmptyRow({ text }: { text: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground text-balance">
      {text}
    </div>
  )
}
