import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ProfileProvider } from "@/components/profile-provider"
import { BottomNav } from "@/components/bottom-nav"
import { Toaster } from "@/components/ui/sonner"
import type { Profile } from "@/lib/types"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  return (
    <ProfileProvider userId={user.id} initialProfile={(profile as Profile) ?? null}>
      <div className="mx-auto min-h-svh w-full max-w-md pb-28">{children}</div>
      <BottomNav />
      <Toaster position="top-center" />
    </ProfileProvider>
  )
}
