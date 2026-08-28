"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"
import { useProfile } from "@/components/profile-provider"
import { AppHeader } from "@/components/app-header"
import { CreateMatchDialog } from "@/components/create-match-dialog"
import { formatUSD } from "@/lib/constants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { Swords, Plus, Zap, Users, LinkIcon, Loader2 } from "lucide-react"

const supabase = createClient()

export default function MatchesPage() {
  const { profile } = useProfile()
  const router = useRouter()
  const [joining, setJoining] = useState<string | null>(null)
  const [inviteInput, setInviteInput] = useState("")

  const { data: rooms, mutate } = useSWR(
    "open-rooms",
    async () => {
      const { data } = await supabase
        .from("matches")
        .select("id, match_id, game, stake, created_at, player1_id, player1:player1_id(username, badge)")
        .eq("status", "waiting")
        .order("created_at", { ascending: false })
      return data ?? []
    },
    { refreshInterval: 3000 },
  )

  async function joinRoom(matchUuid: string, stake: number) {
    if (profile && stake > profile.balance) {
      toast.error("رصيدك لا يكفي لدخول هذا التحدي")
      return
    }
    setJoining(matchUuid)
    const { error } = await supabase.rpc("join_match", { p_match: matchUuid })
    setJoining(null)
    if (error) {
      toast.error(
        error.message.includes("insufficient")
          ? "رصيدك غير كافٍ"
          : error.message.includes("joinable")
            ? "لم تعد هذه الغرفة متاحة"
            : "تعذّر الانضمام",
      )
      mutate()
      return
    }
    router.push(`/room/${matchUuid}`)
  }

  async function quickMatch() {
    const available = (rooms ?? []).filter(
      (r: any) => r.player1_id !== profile?.id && (!profile || r.stake <= profile.balance),
    )
    if (available.length === 0) {
      toast.info("لا يوجد خصم متاح الآن، أنشئ تحدياً وانتظر منافساً")
      return
    }
    const target = available[available.length - 1]
    await joinRoom(target.id, target.stake)
  }

  function openInvite() {
    const raw = inviteInput.trim()
    if (!raw) return
    // Accept either a full invite link or a raw room id
    const match = raw.match(/room\/([0-9a-f-]{10,})/i)
    const id = match ? match[1] : raw
    router.push(`/room/${id}`)
  }

  return (
    <div>
      <AppHeader title="المباريات" subtitle="ابحث عن خصم وابدأ التحدي" />

      <div className="space-y-6 p-5">
        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={quickMatch}
            className="gradient-magenta glow-magenta h-16 flex-col gap-0.5 rounded-3xl font-bold text-white"
          >
            <Zap className="size-6" />
            مباراة سريعة
          </Button>
          <CreateMatchDialog
            trigger={
              <Button className="gradient-cyan glow-cyan h-16 flex-col gap-0.5 rounded-3xl font-bold text-background">
                <Plus className="size-6" />
                إنشاء تحدٍ
              </Button>
            }
          />
        </div>

        {/* Join by invite link */}
        <div className="rounded-3xl border border-border bg-card p-4 shadow-lg">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <LinkIcon className="size-4 text-primary" /> الانضمام عبر رابط دعوة
          </label>
          <div className="mt-2 flex items-center gap-2">
            <Input
              value={inviteInput}
              onChange={(e) => setInviteInput(e.target.value)}
              placeholder="الصق رابط الدعوة هنا"
              className="h-11 flex-1 rounded-2xl text-sm"
            />
            <Button onClick={openInvite} className="gradient-cyan h-11 shrink-0 rounded-2xl px-4 font-bold text-background">
              دخول
            </Button>
          </div>
        </div>

        {/* Open rooms */}
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Swords className="size-5 text-accent" /> تحديات متاحة
          </h2>
          {rooms && rooms.length > 0 ? (
            <div className="space-y-3">
              {rooms.map((r: any) => {
                const own = r.player1_id === profile?.id
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-3xl border border-border bg-card p-4 shadow-lg"
                  >
                    <div className="flex items-center gap-3">
                      <span className="gradient-magenta flex size-12 items-center justify-center rounded-2xl text-white">
                        <Users className="size-6" />
                      </span>
                      <div>
                        <p className="text-sm font-bold">{r.player1?.username ?? "لاعب"}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.game} · <span className="font-mono">#{r.match_id}</span>
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-extrabold text-neon-green">
                          الرهان {formatUSD(r.stake)}
                        </p>
                      </div>
                    </div>
                    {own ? (
                      <Button
                        onClick={() => router.push(`/room/${r.id}`)}
                        variant="outline"
                        className="h-11 rounded-2xl border-primary/50 bg-transparent font-bold text-primary"
                      >
                        غرفتي
                      </Button>
                    ) : (
                      <Button
                        onClick={() => joinRoom(r.id, r.stake)}
                        disabled={joining === r.id}
                        className="gradient-green h-11 rounded-2xl px-6 font-bold text-black"
                      >
                        {joining === r.id ? <Loader2 className="size-5 animate-spin" /> : "انضم"}
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground text-balance">
              لا توجد تحديات متاحة حالياً. أنشئ تحدياً جديداً وشارك رابط الدعوة مع صديقك!
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
