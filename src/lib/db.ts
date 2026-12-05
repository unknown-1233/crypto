import type { SupabaseClient } from "@supabase/supabase-js"
import type {
  Opportunity,
  ActivityLogEntry,
  TransactionCoin,
  Category,
  Status,
  Confidence,
  Effort,
} from "@/types"

export interface DbClient {
  from: SupabaseClient["from"]
  auth: SupabaseClient["auth"]
}

export async function getUserId(supabase: DbClient): Promise<string> {
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    throw new Error("Not authenticated")
  }
  return data.user.id
}

// ---------------------------------------------------------------------------
// Opportunities
// ---------------------------------------------------------------------------

function opportunityToDb(o: Partial<Opportunity>, userId: string) {
  return {
    user_id: userId,
    project_name: o.projectName ?? "",
    category: (o.category ?? "Airdrop") as Category,
    chain: o.chain ?? "",
    status: (o.status ?? "Researching") as Status,
    confidence: (o.confidence ?? "Speculative") as Confidence,
    effort: (o.effort ?? "Medium") as Effort,
    est_time: o.estimatedTime ?? "",
    est_reward: o.estimatedReward ?? "",
    risk_notes: o.riskNotes ?? "",
    requirements: o.requirements ?? [],
    official_url: o.officialLink ?? "",
    wallet_label: o.walletLabel ?? "",
    next_action_date: o.deadline ?? "",
    notes: o.notes ?? "",
    flags: {},
  } as Record<string, unknown>
}

function dbToOpportunity(row: Record<string, unknown>): Opportunity {
  return {
    id: String(row.id ?? ""),
    projectName: String(row.project_name ?? ""),
    category: (row.category ?? "Airdrop") as Category,
    chain: String(row.chain ?? ""),
    status: (row.status ?? "Researching") as Status,
    confidence: (row.confidence ?? "Speculative") as Confidence,
    effort: (row.effort ?? "Medium") as Effort,
    estimatedTime: String(row.est_time ?? ""),
    estimatedReward: String(row.est_reward ?? ""),
    riskNotes: String(row.risk_notes ?? ""),
    requirements: Array.isArray(row.requirements)
      ? (row.requirements as unknown[]).map(String)
      : [],
    officialLink: String(row.official_url ?? ""),
    walletLabel: String(row.wallet_label ?? ""),
    deadline: String(row.next_action_date ?? ""),
    notes: String(row.notes ?? ""),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  }
}

export async function listOpportunities(supabase: DbClient) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("opportunities")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
  if (error) throw error
  return (data ?? []).map(dbToOpportunity)
}

export async function createOpportunity(supabase: DbClient, input: Opportunity) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("opportunities")
    .insert(opportunityToDb(input, userId))
    .select()
    .single()
  if (error) throw error
  return dbToOpportunity(data as Record<string, unknown>)
}

export async function updateOpportunity(
  supabase: DbClient,
  id: string,
  input: Partial<Opportunity>
) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("opportunities")
    .update(opportunityToDb(input, userId))
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single()
  if (error) throw error
  return dbToOpportunity(data as Record<string, unknown>)
}

export async function deleteOpportunity(supabase: DbClient, id: string) {
  const userId = await getUserId(supabase)
  const { error } = await supabase
    .from("opportunities")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Activity logs
// ---------------------------------------------------------------------------

function logToDb(l: Partial<ActivityLogEntry>, userId: string) {
  return {
    user_id: userId,
    date: l.date ?? "",
    project: l.project ?? "",
    wallet_label: l.walletLabel ?? "",
    action: l.actionTaken ?? "",
    time_spent: l.timeSpent ?? "",
    fee_spent: l.gasFeeSpent ?? "",
    result: l.resultStatus ?? "Success",
    notes: l.notes ?? "",
  } as Record<string, unknown>
}

function dbToLog(row: Record<string, unknown>): ActivityLogEntry {
  return {
    id: String(row.id ?? ""),
    date: String(row.date ?? ""),
    project: String(row.project ?? ""),
    walletLabel: String(row.wallet_label ?? ""),
    actionTaken: String(row.action ?? ""),
    timeSpent: String(row.time_spent ?? ""),
    gasFeeSpent: String(row.fee_spent ?? ""),
    resultStatus: String(row.result ?? "Success"),
    notes: String(row.notes ?? ""),
  }
}

export async function listActivityLogs(supabase: DbClient) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []).map(dbToLog)
}

export async function createActivityLog(
  supabase: DbClient,
  input: ActivityLogEntry
) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("activity_logs")
    .insert(logToDb(input, userId))
    .select()
    .single()
  if (error) throw error
  return dbToLog(data as Record<string, unknown>)
}

export async function updateActivityLog(
  supabase: DbClient,
  id: string,
  input: Partial<ActivityLogEntry>
) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("activity_logs")
    .update(logToDb(input, userId))
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single()
  if (error) throw error
  return dbToLog(data as Record<string, unknown>)
}

export async function deleteActivityLog(supabase: DbClient, id: string) {
  const userId = await getUserId(supabase)
  const { error } = await supabase
    .from("activity_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Coin networks
// ---------------------------------------------------------------------------

function coinToDb(c: Partial<TransactionCoin>, userId: string) {
  return {
    user_id: userId,
    token: c.token ?? "",
    network: c.network ?? "",
    fee_level: (c.typicalFeeLevel ?? "Low") as "Low" | "Medium" | "High",
    settlement_speed: c.settlementSpeed ?? "",
    acceptance: c.merchantAcceptance ?? "",
    best_use: c.bestUseCase ?? "",
    notes: c.notes ?? "",
  } as Record<string, unknown>
}

function dbToCoin(row: Record<string, unknown>): TransactionCoin {
  return {
    id: String(row.id ?? ""),
    token: String(row.token ?? ""),
    network: String(row.network ?? ""),
    typicalFeeLevel: (row.typical_fee_level ?? row.fee_level ?? "Low") as
      | "Low"
      | "Medium"
      | "High",
    settlementSpeed: String(row.settlement_speed ?? ""),
    merchantAcceptance: String(row.acceptance ?? ""),
    bestUseCase: String(row.best_use ?? ""),
    notes: String(row.notes ?? ""),
  }
}

export async function listCoinNetworks(supabase: DbClient) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("coin_networks")
    .select("*")
    .eq("user_id", userId)
    .order("token", { ascending: true })
  if (error) throw error
  return (data ?? []).map(dbToCoin)
}

export async function upsertCoinNetwork(supabase: DbClient, input: TransactionCoin) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("coin_networks")
    .upsert(coinToDb(input, userId), {
      onConflict: "user_id,token,network",
    })
    .select()
  if (error) throw error
  return (data ?? []).map(dbToCoin)
}

export async function deleteCoinNetwork(supabase: DbClient, id: string) {
  const userId = await getUserId(supabase)
  const { error } = await supabase
    .from("coin_networks")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Safety acknowledgements
// ---------------------------------------------------------------------------

export async function listSafetyAcknowledgements(supabase: DbClient) {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("safety_acknowledgements")
    .select("item_key")
    .eq("user_id", userId)
  if (error) throw error
  return new Set((data ?? []).map((r) => String(r.item_key)))
}

export async function acknowledgeSafetyItem(
  supabase: DbClient,
  itemKey: string,
  acknowledged: boolean
) {
  const userId = await getUserId(supabase)
  if (acknowledged) {
    const { error } = await supabase
      .from("safety_acknowledgements")
      .upsert(
        { user_id: userId, item_key: itemKey },
        { onConflict: "user_id,item_key" }
      )
    if (error) throw error
  } else {
    const { error } = await supabase
      .from("safety_acknowledgements")
      .delete()
      .eq("user_id", userId)
      .eq("item_key", itemKey)
    if (error) throw error
  }
}

// ---------------------------------------------------------------------------
// Profiles / onboarding
// ---------------------------------------------------------------------------

export interface Profile {
  id: string
  created_at: string
  onboarding_completed: boolean
}

export async function getProfile(supabase: DbClient): Promise<Profile | null> {
  const userId = await getUserId(supabase)
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()
  if (error) return null
  return data as Profile
}

export async function ensureProfile(supabase: DbClient): Promise<Profile> {
  const userId = await getUserId(supabase)
  const existing = await getProfile(supabase)
  if (existing) return existing
  const { data, error } = await supabase
    .from("profiles")
    .insert({ id: userId, onboarding_completed: false })
    .select()
    .single()
  if (error) throw error
  return data as Profile
}

export async function markOnboardingCompleted(supabase: DbClient) {
  const userId = await getUserId(supabase)
  const { error } = await supabase
    .from("profiles")
    .update({ onboarding_completed: true })
    .eq("id", userId)
  if (error) throw error
}

// ---------------------------------------------------------------------------
// Clear all user data
// ---------------------------------------------------------------------------

export async function clearUserData(supabase: DbClient) {
  const userId = await getUserId(supabase)
  await supabase.from("opportunities").delete().eq("user_id", userId)
  await supabase.from("activity_logs").delete().eq("user_id", userId)
  await supabase.from("coin_networks").delete().eq("user_id", userId)
  await supabase
    .from("safety_acknowledgements")
    .delete()
    .eq("user_id", userId)
  await supabase
    .from("profiles")
    .update({ onboarding_completed: false })
    .eq("id", userId)
}

