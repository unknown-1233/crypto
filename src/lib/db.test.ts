import { describe, it, expect } from "vitest"
import type { DbClient } from "@/lib/db"
import type { Opportunity } from "@/types"
import {
  importFileSchema,
  opportunitySchema,
  activityLogSchema,
  coinSchema,
} from "@/lib/validators/import"

// ---------------------------------------------------------------------------
// Mock Supabase client
// ---------------------------------------------------------------------------

type QueryCall = { table: string; method: string; args: unknown[] }

function mockClient(
  rows: Record<string, unknown[]> = {},
): DbClient & { calls: QueryCall[] } {
  const calls: QueryCall[] = []
  const store: Record<string, unknown[]> = { ...rows }
  let _table = ""
  let singleCalled = false
  let lastInserted: unknown | null = null

  const chain: Record<string, unknown> = {
    calls,
    from(table: string) {
      _table = table
      singleCalled = false
      return chain
    },
    select() {
      calls.push({ table: _table, method: "select", args: [] })
      return chain
    },
    eq(column: string, value: unknown) {
      calls.push({ table: _table, method: "eq", args: [column, value] })
      return chain
    },
    order() {
      calls.push({ table: _table, method: "order", args: [] })
      return chain
    },
    single() {
      singleCalled = true
      return chain
    },
    insert(input: Record<string, unknown>) {
      calls.push({ table: _table, method: "insert", args: [input] })
      const id = (input.id ?? `mock-${Math.random().toString(36).slice(2)}`) as string
      const row = { ...input, id }
      store[_table] = [...(store[_table] ?? []), row]
      lastInserted = row
      return chain
    },
    upsert(input: Record<string, unknown>) {
      calls.push({ table: _table, method: "upsert", args: [input] })
      return chain
    },
    delete() {
      calls.push({ table: _table, method: "delete", args: [] })
      store[_table] = []
      return chain
    },
    auth: {
      getUser() {
        return { data: { user: { id: "user-123" } }, error: null }
      },
    },
    then(resolve: (value: { data: unknown; error: unknown }) => void) {
      const tableRows = store[_table] ?? []
      let filtered = tableRows
      const eqCalls = calls.filter((c) => c.method === "eq")
      for (const eq of eqCalls) {
        const [col, val] = eq.args as [string, unknown]
        filtered = filtered.filter((r) => (r as Record<string, unknown>)[col] === val)
      }
      if (singleCalled) {
        resolve({ data: lastInserted ?? (filtered[0] ?? null), error: null })
      } else {
        resolve({ data: filtered, error: null })
      }
    },
  }
  return chain as unknown as DbClient & { calls: QueryCall[] }
}

describe("db layer (RLS-scoped)", () => {
  it("listOpportunities filters by user_id", async () => {
    const { listOpportunities } = await import("@/lib/db")
    const client = mockClient({
      opportunities: [
        {
          id: "a",
          user_id: "user-123",
          project_name: "x",
          category: "Airdrop",
          chain: "",
          status: "Active",
          confidence: "Speculative",
          effort: "Low",
          est_time: "",
          est_reward: "",
          risk_notes: "",
          requirements: [],
          official_url: "",
          wallet_label: "",
          next_action_date: "",
          notes: "",
          flags: {},
        },
      ],
    })
    const rows = await listOpportunities(client)
    expect(rows.length).toBe(1)
    const userIdCall = client.calls.find(
      (c) => c.table === "opportunities" && c.method === "eq" && c.args[0] === "user_id",
    )
    expect(userIdCall).toBeDefined()
    expect(userIdCall?.args[1]).toBe("user-123")
  })

  it("createOpportunity inserts with user_id", async () => {
    const { createOpportunity } = await import("@/lib/db")
    const client = mockClient({ opportunities: [] })
    const input = {
      id: "new-1",
      projectName: "Test",
      category: "Airdrop",
      chain: "Ethereum",
      status: "Active",
      confidence: "Speculative",
      effort: "Low",
      estimatedTime: "1 hr",
      estimatedReward: "Unknown",
      riskNotes: "",
      requirements: [],
      officialLink: "",
      walletLabel: "Label",
      deadline: "",
      notes: "",
      createdAt: "",
      updatedAt: "",
    }
    await createOpportunity(client, input as unknown as Opportunity)
    const insertCall = client.calls.find((c) => c.method === "insert")
    expect(insertCall).toBeDefined()
    expect((insertCall!.args[0] as Record<string, unknown>).user_id).toBe("user-123")
  })
})

describe("import validators", () => {
  it("accepts a valid import file", () => {
    const valid = {
      opportunities: [
        {
          projectName: "Test",
          category: "Airdrop",
          chain: "Ethereum",
          status: "Active",
          confidence: "Speculative",
          effort: "Low",
          estimatedTime: "1 hr",
          estimatedReward: "Unknown",
          riskNotes: "",
          requirements: [],
          officialLink: "",
          walletLabel: "Label",
          deadline: "",
          notes: "",
        },
      ],
      activityLogs: [],
      coins: [],
      safety: [],
    }
    const result = importFileSchema.safeParse(valid)
    expect(result.success).toBe(true)
  })

  it("rejects an invalid import file", () => {
    const result = importFileSchema.safeParse({ opportunities: "not-an-array" })
    expect(result.success).toBe(false)
  })

  it("opportunity schema requires projectName", () => {
    const result = opportunitySchema.safeParse({
      category: "Airdrop",
      chain: "",
      status: "Researching",
      confidence: "Speculative",
      effort: "Low",
      estimatedTime: "",
      estimatedReward: "",
      riskNotes: "",
      requirements: [],
      officialLink: "",
      walletLabel: "",
      deadline: "",
      notes: "",
    })
    expect(result.success).toBe(false)
  })

  it("coin schema validates fee level enum", () => {
    const result = coinSchema.safeParse({
      token: "USDT",
      network: "Tron",
      typicalFeeLevel: "Low",
      settlementSpeed: "Fast",
      merchantAcceptance: "High",
      bestUseCase: "Checkout",
      notes: "",
    })
    expect(result.success).toBe(true)

    const bad = coinSchema.safeParse({
      token: "USDT",
      network: "Tron",
      typicalFeeLevel: "Free",
      settlementSpeed: "Fast",
      merchantAcceptance: "High",
      bestUseCase: "Checkout",
      notes: "",
    })
    expect(bad.success).toBe(false)
  })

  it("activity log schema requires project and action", () => {
    const good = activityLogSchema.safeParse({
      date: "2026-12-05",
      project: "Test",
      walletLabel: "Label",
      actionTaken: "Bridged",
      timeSpent: "10 mins",
      gasFeeSpent: "$0.15",
      resultStatus: "Success",
      notes: "",
    })
    expect(good.success).toBe(true)

    const bad = activityLogSchema.safeParse({
      date: "2026-12-05",
      project: "",
      walletLabel: "Label",
      actionTaken: "",
      timeSpent: "",
      gasFeeSpent: "",
      resultStatus: "Success",
      notes: "",
    })
    expect(bad.success).toBe(false)
  })
})
