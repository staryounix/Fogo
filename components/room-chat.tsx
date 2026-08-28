"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Send } from "lucide-react"
import type { Message } from "@/lib/types"

export function RoomChat({ matchId, userId }: { matchId: string; userId: string }) {
  const supabase = createClient()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true

    async function load() {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("match_id", matchId)
        .order("created_at", { ascending: true })
      if (active && data) setMessages(data as Message[])
    }
    load()

    const channel = supabase
      .channel(`room-messages-${matchId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `match_id=eq.${matchId}` },
        (payload) => {
          setMessages((prev) => {
            const next = payload.new as Message
            if (prev.some((m) => m.id === next.id)) return prev
            return [...prev, next]
          })
        },
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [matchId, supabase])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const content = input.trim()
    if (!content || sending) return
    setSending(true)
    setInput("")
    const { error } = await supabase.from("messages").insert({
      match_id: matchId,
      user_id: userId,
      content,
    })
    if (error) setInput(content)
    setSending(false)
  }

  return (
    <div className="flex flex-col rounded-3xl border border-border bg-card shadow-neon-sm overflow-hidden h-[400px]">
      <div className="border-b border-border px-4 py-3">
        <h3 className="font-semibold text-sm">دردشة الغرفة</h3>
        <p className="text-xs text-muted-foreground">تواصل مع خصمك مباشرة</p>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-2">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-muted-foreground my-auto">لا توجد رسائل بعد. ابدأ المحادثة!</p>
        ) : (
          messages.map((m) => {
            const mine = m.user_id === userId
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${
                    mine
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            )
          })
        )}
      </div>
      <form onSubmit={send} className="border-t border-border p-3 flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              send(e)
            }
          }}
          placeholder="اكتب رسالة..."
          className="flex-1 rounded-full bg-muted px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
          aria-label="إرسال"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  )
}
