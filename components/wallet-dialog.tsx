"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useProfile } from "@/components/profile-provider"
import { whatsappLink, formatUSD } from "@/lib/constants"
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

const PRESETS = [5, 10, 20, 50, 100]

export function WalletDialog({
  mode,
  trigger,
}: {
  mode: "charge" | "withdraw"
  trigger: React.ReactNode
}) {
  const { profile } = useProfile()
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState<number | "">("")
  const [loading, setLoading] = useState(false)

  const isCharge = mode === "charge"
  const title = isCharge ? "شحن الرصيد" : "سحب الأرباح"

  async function submit() {
    const value = typeof amount === "number" ? amount : Number.parseFloat(String(amount))
    if (!value || value <= 0) {
      toast.error("أدخل مبلغاً صحيحاً")
      return
    }
    if (!isCharge && profile && value > profile.balance) {
      toast.error("المبلغ أكبر من رصيدك المتاح")
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.from("transactions").insert({
      user_id: profile!.id,
      type: mode,
      amount: value,
      status: "pending",
      note: isCharge ? "طلب شحن عبر واتساب" : "طلب سحب عبر واتساب",
    })
    if (error) {
      toast.error("تعذّر إنشاء الطلب")
      setLoading(false)
      return
    }

    const msg = isCharge
      ? `مرحباً، أرغب في *شحن* رصيدي في Esports Challenge.\n\n👤 المستخدم: ${profile!.username}\n🆔 رقم الحساب: ${profile!.account_id}\n💰 المبلغ المطلوب شحنه: ${formatUSD(value)}\n\nسأقوم بتحويل المبلغ الآن.`
      : `مرحباً، أرغب في *سحب* أرباحي من Esports Challenge.\n\n👤 المستخدم: ${profile!.username}\n🆔 رقم الحساب: ${profile!.account_id}\n💵 المبلغ المطلوب سحبه: ${formatUSD(value)}\n\nهذه تفاصيل حسابي لإتمام التحويل.`

    setLoading(false)
    setOpen(false)
    setAmount("")
    toast.success("تم إنشاء الطلب، جارِ تحويلك إلى واتساب")
    window.open(whatsappLink(msg), "_blank")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {isCharge
              ? "اختر المبلغ ثم أكّد ليتم تحويلك إلى واتساب لإتمام العملية يدوياً."
              : "اختر مبلغ السحب وسيتم تحويلك إلى واتساب مع تفاصيل حسابك."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setAmount(p)}
              className={`rounded-2xl border py-3 font-mono font-bold transition-colors ${
                amount === p
                  ? "gradient-cyan border-transparent text-background"
                  : "border-border bg-secondary text-foreground"
              }`}
            >
              ${p}
            </button>
          ))}
        </div>

        <Input
          type="number"
          inputMode="decimal"
          min={1}
          placeholder="مبلغ آخر ($)"
          value={amount}
          onChange={(e) => setAmount(e.target.value === "" ? "" : Number.parseFloat(e.target.value))}
          className="h-12 rounded-2xl text-center font-mono text-lg"
        />

        {!isCharge && (
          <p className="text-center text-xs text-muted-foreground">
            رصيدك المتاح: <span className="font-mono text-neon-green">{formatUSD(profile?.balance)}</span>
          </p>
        )}

        <Button
          onClick={submit}
          disabled={loading}
          className={`h-12 w-full rounded-2xl text-base font-bold ${
            isCharge ? "gradient-green text-black" : "gradient-gold text-black"
          }`}
        >
          {loading ? <Loader2 className="size-5 animate-spin" /> : "تأكيد والمتابعة إلى واتساب"}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
