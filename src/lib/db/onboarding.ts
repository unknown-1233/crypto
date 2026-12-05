import { listOpportunities, createOpportunity } from "@/lib/db"
import { listCoinNetworks, upsertCoinNetwork } from "@/lib/db"
import type { DbClient } from "@/lib/db"
import { SEED_OPPORTUNITIES, SEED_COINS } from "@/data/seed"

export async function isOnboarded(supabase: DbClient): Promise<boolean> {
  const opportunities = await listOpportunities(supabase)
  return opportunities.length > 0
}

export async function seedOnboarding(supabase: DbClient): Promise<void> {
  // Idempotent: only seed if the user has no opportunities yet.
  const existing = await listOpportunities(supabase)
  if (existing.length === 0) {
    for (const seed of SEED_OPPORTUNITIES) {
      await createOpportunity(supabase, seed)
    }
  }

  const existingCoins = await listCoinNetworks(supabase)
  if (existingCoins.length === 0) {
    for (const seed of SEED_COINS) {
      await upsertCoinNetwork(supabase, seed)
    }
  }
}
