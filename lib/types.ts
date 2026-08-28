export type Profile = {
  id: string
  username: string
  account_id: string
  balance: number
  total_earnings: number
  xp: number
  level: number
  badge: string
  wins: number
  losses: number
  referral_code: string
  referred_by: string | null
  is_admin: boolean
  created_at: string
}

export type Match = {
  id: string
  match_id: string
  game: string
  stake: number
  commission_rate: number
  status: "waiting" | "countdown" | "active" | "submitted" | "completed" | "disputed" | "cancelled"
  player1_id: string
  player2_id: string | null
  winner_id: string | null
  created_at: string
}

export type Transaction = {
  id: string
  user_id: string
  type: "charge" | "withdraw" | "win" | "loss" | "referral" | "stake_hold" | "refund"
  amount: number
  status: "pending" | "approved" | "rejected" | "completed"
  note: string | null
  created_at: string
}

export type Message = {
  id: string
  match_id: string
  user_id: string
  content: string
  created_at: string
}
