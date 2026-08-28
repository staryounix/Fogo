import Link from "next/link"
import { Button } from "@/components/ui/button"
import { MailCheck } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 py-12 text-center">
      <div className="gradient-green flex size-16 items-center justify-center rounded-3xl">
        <MailCheck className="size-8 text-black" />
      </div>
      <div className="space-y-2">
        <h1 className="text-xl font-bold">تحقق من بريدك الإلكتروني</h1>
        <p className="max-w-sm text-balance text-sm text-muted-foreground">
          أرسلنا لك رابط تأكيد. افتح بريدك واضغط على الرابط لتفعيل حسابك ثم سجّل الدخول للبدء في التحديات.
        </p>
      </div>
      <Button asChild className="gradient-cyan h-12 rounded-2xl px-8 font-bold text-background">
        <Link href="/auth/login">الذهاب لتسجيل الدخول</Link>
      </Button>
    </main>
  )
}
