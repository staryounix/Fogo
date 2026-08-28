// WhatsApp business number used for charge / withdraw requests and room notifications.
export const ADMIN_WHATSAPP = "212604084574"

export function formatUSD(amount: number | string | null | undefined) {
  const n = typeof amount === "string" ? Number.parseFloat(amount) : amount ?? 0
  return `$${(Number.isFinite(n) ? (n as number) : 0).toFixed(2)}`
}

export function whatsappLink(message: string) {
  return `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`
}

export const BADGES: Record<string, { label: string; className: string }> = {
  bronze: { label: "برونزي", className: "gradient-gold text-black" },
  gold: { label: "ذهبي", className: "gradient-gold text-black" },
  legendary: { label: "أسطوري", className: "gradient-magenta text-white" },
}

export const GAMES = ["Free Fire", "PUBG Mobile", "Call of Duty", "eFootball", "FIFA", "Fortnite"]
