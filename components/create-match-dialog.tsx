"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { useProfile } from "@/components/profile-provider"
import { GAMES, formatUSD } from "@/lib/constants"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

const STAKES = [1, 5, 10, 20, 50]

export function CreateMatchDialog({ trigger }: { trigger: React.ReactNode }) {
  const { profile } = useProfile()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [game, setGame] = useState(GAMES[0])
  const [stake, setStake] = useState<number | "">(5)
  const [loading, setLoading] = useState(false)

  async function create() {
    const value = typeof stake === "number" ? stake : Number.parseFloat(String(stake))
    if (!value || value <= 0) return toast.error("أدخل مبلغ رهان صحيح")
    if (profile && value > profile.balance) return toast.error("رصيدك لا يكفي لهذا الرهان")

    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase.rpc("create_match", { p_game: game, p_stake: value })
    setLoading(false)
    if (error) {
      toast.error(error.message.includes("insufficient") ? "رصيدك غير كافٍ" : "تعذّر إنشاء الغرفة")
      return
    }
    setOpen(false)
    const match = Array.isArray(data) ? data[0] : data
    router.push(`/room/${match.id}`)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader>
          <DialogTitle>إنشاء تحدٍ جديد</DialogTitle>
          <DialogDescription>اختر اللعبة ومبلغ الرهان. سيُحجز المبلغ من رصيدك حتى انتهاء المباراة.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label className="text-sm font-semibold">اللعبة</label>
          <div className="grid grid-cols-2 gap-2">
            {GAMES.map((g) => (
              <button
                key={g}
                onClick={() => setGame(g)}
                className={`rounded-2xl border py-2.5 text-sm font-semibold transition-colors ${
                  game === g ? "gradient-cyan border-transparent text-background" : "border-border bg-secondary"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold">مبلغ الرهان</label>
          <div className="grid grid-cols-5 gap-2">
            {STAKES.map((s) => (
              <button
                key={s}
                onClick={() => setStake(s)}
                className={`rounded-2xl border py-2.5 font-mono text-sm font-bold transition-colors ${
                  stake === s ? "gradient-green border-transparent text-black" : "border-border bg-secondary"
                }`}
              >
                ${s}
              </button>
            ))}
          </div>
          <Input
            type="number"
            inputMode="decimal"
            min={1}
            placeholder="مبلغ آخر"
            value={stake}
            onChange={(e) => setStake(e.target.value === "" ? "" : Number.parseFloat(e.target.value))}
            className="h-11 rounded-2xl text-center font-mono"
          />
        </div>

        <p className="text-center text-xs text-muted-foreground">
          رصيدك: <span className="font-mono text-neon-green">{formatUSD(profile?.balance)}</span>
        </p>

        <Button
          onClick={create}
          disabled={loading}
          className="gradient-cyan glow-cyan h-12 w-full rounded-2xl text-base font-bold text-background"
        >
          {loading ? <Loader2 className="size-5 animate-spin" /> : "إنشاء الغرفة"}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
