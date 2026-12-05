import { z } from "zod"
import {
  importFileSchema,
  opportunitySchema,
  activityLogSchema,
  coinSchema,
  type ImportFile,
} from "@/lib/validators/import"
import {
  createOpportunity,
  createActivityLog,
  upsertCoinNetwork,
  acknowledgeSafetyItem,
  getUserId,
} from "@/lib/db"
import type { DbClient } from "@/lib/db"
import type { Opportunity, ActivityLogEntry, TransactionCoin } from "@/types"

type OppInput = z.infer<typeof opportunitySchema>
type LogInput = z.infer<typeof activityLogSchema>
type CoinInput = z.infer<typeof coinSchema>

export async function exportDataFromDb(supabase: DbClient): Promise<string> {
  const { listOpportunities } = await import("@/lib/db")
  const { listActivityLogs } = await import("@/lib/db")
  const { listCoinNetworks } = await import("@/lib/db")
  const { listSafetyAcknowledgements } = await import("@/lib/db")

  const [opportunities, activityLogs, coins, safety] = await Promise.all([
    listOpportunities(supabase),
    listActivityLogs(supabase),
    listCoinNetworks(supabase),
    listSafetyAcknowledgements(supabase),
  ])

  const payload: ImportFile = {
    opportunities,
    activityLogs,
    coins,
    safety: Array.from(safety).map((itemKey) => ({
      id: itemKey,
      text: "",
      acknowledged: true,
    })),
    exportedAt: new Date().toISOString(),
  }
  return JSON.stringify(payload, null, 2)
}

function toOpportunityInput(op: OppInput): Opportunity {
  return {
    id: op.id ?? crypto.randomUUID(),
    projectName: op.projectName,
    category: op.category,
    chain: op.chain,
    status: op.status,
    confidence: op.confidence,
    effort: op.effort,
    estimatedTime: op.estimatedTime,
    estimatedReward: op.estimatedReward,
    riskNotes: op.riskNotes,
    requirements: op.requirements,
    officialLink: op.officialLink,
    walletLabel: op.walletLabel,
    deadline: op.deadline,
    notes: op.notes,
    createdAt: op.createdAt ?? new Date().toISOString(),
    updatedAt: op.updatedAt ?? new Date().toISOString(),
  }
}

function toLogInput(log: LogInput): ActivityLogEntry {
  return {
    id: log.id ?? crypto.randomUUID(),
    date: log.date,
    project: log.project,
    walletLabel: log.walletLabel,
    actionTaken: log.actionTaken,
    timeSpent: log.timeSpent,
    gasFeeSpent: log.gasFeeSpent,
    resultStatus: log.resultStatus,
    notes: log.notes,
  }
}

function toCoinInput(coin: CoinInput): TransactionCoin {
  return {
    id: coin.id ?? crypto.randomUUID(),
    token: coin.token,
    network: coin.network,
    typicalFeeLevel: coin.typicalFeeLevel,
    settlementSpeed: coin.settlementSpeed,
    merchantAcceptance: coin.merchantAcceptance,
    bestUseCase: coin.bestUseCase,
    notes: coin.notes,
  }
}

export async function importDataToDb(
  supabase: DbClient,
  json: string
): Promise<void> {
  const parsed = importFileSchema.safeParse(JSON.parse(json))
  if (!parsed.success) {
    throw new Error("Invalid import file format")
  }
  const data = parsed.data

  const userId = await getUserId(supabase)

  // Replace existing data for this user (restore semantics).
  await supabase.from("opportunities").delete().eq("user_id", userId)
  await supabase.from("activity_logs").delete().eq("user_id", userId)
  await supabase.from("coin_networks").delete().eq("user_id", userId)
  await supabase
    .from("safety_acknowledgements")
    .delete()
    .eq("user_id", userId)

  if (data.opportunities) {
    for (const op of data.opportunities) {
      await createOpportunity(supabase, toOpportunityInput(op))
    }
  }

  if (data.activityLogs) {
    for (const log of data.activityLogs) {
      await createActivityLog(supabase, toLogInput(log))
    }
  }

  if (data.coins) {
    for (const coin of data.coins) {
      await upsertCoinNetwork(supabase, toCoinInput(coin))
    }
  }

  if (data.safety) {
    for (const item of data.safety) {
      if (item.acknowledged) {
        await acknowledgeSafetyItem(supabase, item.id, true)
      }
    }
  }
}
