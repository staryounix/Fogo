"use client"

import { useEffect, useState } from "react"

export function MatchCountdown({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(10)

  useEffect(() => {
    if (count <= 0) {
      onComplete()
      return
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [count, onComplete])

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-10">
      <p className="text-sm text-muted-foreground">يتم تجهيز الغرفة...</p>
      <div className="relative grid place-items-center">
        <div className="absolute size-32 rounded-full bg-primary/20 blur-2xl animate-pulse" aria-hidden />
        <div className="grid size-28 place-items-center rounded-full border-4 border-primary bg-card shadow-neon">
          <span className="font-mono text-5xl font-bold text-primary tabular-nums">{count}</span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">ستفتح الغرفة تلقائياً</p>
    </div>
  )
}
