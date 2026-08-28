"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Gamepad2, Loader2 } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(
        error.message.toLowerCase().includes("email not confirmed")
          ? "يجب تأكيد بريدك الإلكتروني أولاً قبل تسجيل الدخول."
          : "بيانات الدخول غير صحيحة.",
      )
      setLoading(false)
      return
    }
    router.push("/home")
    router.refresh()
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 px-6 py-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="gradient-cyan glow-cyan flex size-16 items-center justify-center rounded-3xl">
          <Gamepad2 className="size-8 text-background" />
        </div>
        <h1 className="font-mono text-2xl font-extrabold tracking-tight text-glow">ESPORTS CHALLENGE</h1>
        <p className="text-sm text-muted-foreground text-balance">تحدَّ، العب، واربح المال الحقيقي</p>
      </div>

      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm space-y-5 rounded-3xl border border-border bg-card p-6 shadow-2xl"
      >
        <h2 className="text-center text-lg font-bold">تسجيل الدخول</h2>
        <div className="space-y-2">
          <Label htmlFor="email">البريد الإلكتروني</Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-12 rounded-2xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">كلمة المرور</Label>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-12 rounded-2xl"
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button
          type="submit"
          disabled={loading}
          className="gradient-cyan glow-cyan h-12 w-full rounded-2xl text-base font-bold text-background hover:opacity-90"
        >
          {loading ? <Loader2 className="size-5 animate-spin" /> : "دخول"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          ليس لديك حساب؟{" "}
          <Link href="/auth/sign-up" className="font-semibold text-primary">
            أنشئ حساباً
          </Link>
        </p>
      </form>
    </main>
  )
}
