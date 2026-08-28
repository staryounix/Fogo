"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Gamepad2, Loader2, Gift } from "lucide-react"

export default function SignUpPage() {
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [ref, setRef] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const params = useSearchParams()

  useEffect(() => {
    const r = params.get("ref")
    if (r) setRef(r.toUpperCase())
  }, [params])

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
        data: {
          username,
          ...(ref ? { ref } : {}),
        },
      },
    })
    if (error) {
      setError(
        error.message.toLowerCase().includes("already")
          ? "هذا البريد مسجّل مسبقاً."
          : error.message.toLowerCase().includes("password")
            ? "كلمة المرور ضعيفة جداً (6 أحرف على الأقل)."
            : error.message,
      )
      setLoading(false)
      return
    }
    router.push("/auth/sign-up-success")
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 px-6 py-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="gradient-magenta glow-magenta flex size-16 items-center justify-center rounded-3xl">
          <Gamepad2 className="size-8 text-white" />
        </div>
        <h1 className="font-mono text-2xl font-extrabold tracking-tight text-glow">ESPORTS CHALLENGE</h1>
        <p className="text-sm text-muted-foreground text-balance">أنشئ حسابك وابدأ التحدي</p>
      </div>

      <form
        onSubmit={handleSignUp}
        className="w-full max-w-sm space-y-5 rounded-3xl border border-border bg-card p-6 shadow-2xl"
      >
        <h2 className="text-center text-lg font-bold">حساب جديد</h2>
        <div className="space-y-2">
          <Label htmlFor="username">اسم اللاعب</Label>
          <Input
            id="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="ProGamer"
            className="h-12 rounded-2xl"
          />
        </div>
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
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-12 rounded-2xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ref" className="flex items-center gap-1.5">
            <Gift className="size-4 text-neon-green" />
            كود الإحالة (اختياري)
          </Label>
          <Input
            id="ref"
            value={ref}
            onChange={(e) => setRef(e.target.value.toUpperCase())}
            placeholder="ABCD1234"
            className="h-12 rounded-2xl font-mono uppercase"
          />
          {ref && <p className="text-xs text-neon-green">ستحصل أنت وصديقك على 5$ عند التسجيل!</p>}
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button
          type="submit"
          disabled={loading}
          className="gradient-magenta glow-magenta h-12 w-full rounded-2xl text-base font-bold text-white hover:opacity-90"
        >
          {loading ? <Loader2 className="size-5 animate-spin" /> : "إنشاء الحساب"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          لديك حساب بالفعل؟{" "}
          <Link href="/auth/login" className="font-semibold text-primary">
            سجّل الدخول
          </Link>
        </p>
      </form>
    </main>
  )
}
