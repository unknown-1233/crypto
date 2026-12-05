"use client"

import { useState, useCallback, useEffect, useMemo } from "react"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import {
  listCoinNetworks,
  upsertCoinNetwork,
} from "@/lib/db"
import type { TransactionCoin } from "@/types"
import { Card } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"

const FEE_LEVELS: { value: "Low" | "Medium" | "High"; label: string }[] = [
  { value: "Low", label: "Low" },
  { value: "Medium", label: "Medium" },
  { value: "High", label: "High" },
]

const RECOMMENDATIONS = [
  {
    title: "Best for everyday checkout",
    coin: "USDT on Tron / USDC on Tron",
    reason:
      "Very low fees, fast settlement, and high merchant acceptance on Tron.",
  },
  {
    title: "Best native coin for completed payments",
    coin: "SOL",
    reason:
      "Native Solana coin with sub-second settlement and tiny fees within the Solana ecosystem.",
  },
  {
    title: "Most accepted but inefficient for small payments",
    coin: "BTC",
    reason:
      "Highest merchant acceptance overall, but high fees and slow settlement make it poor for small payments.",
  },
]

export default function CoinsPage() {
  const supabase = useMemo(() => createBrowserSupabaseClient(), [])
  const [coins, setCoins] = useState<TransactionCoin[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setLoading(true)
      try {
        const data = await listCoinNetworks(supabase)
        if (mounted) setCoins(data)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [supabase])

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const data = await listCoinNetworks(supabase)
      setCoins(data)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const saveCoin = async (
    coin: TransactionCoin,
    field: keyof TransactionCoin,
    value: string,
  ) => {
    const next = [...coins]
    const c = next.find((x) => x.id === coin.id)
    if (!c) return
    ;(c as unknown as Record<string, string>)[field] = value
    setCoins(next)
    try {
      await upsertCoinNetwork(supabase, c)
    } catch (err) {
      alert("Save failed: " + (err as Error).message)
      await refresh()
    }
  }

  if (loading) {
    return <div className="py-10 text-center">Loading…</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Transaction Coin Comparator</h1>
        <p className="text-muted-foreground">
          Compare coins/networks for actual payments. Planning tool only — no
          trades are executed here.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-muted-foreground border-b border-input">
              <th className="pb-3 font-medium">Token</th>
              <th className="pb-3 font-medium">Network</th>
              <th className="pb-3 font-medium w-24">Fee level</th>
              <th className="pb-3 font-medium w-32">Settlement speed</th>
              <th className="pb-3 font-medium w-32">Merchant acceptance</th>
              <th className="pb-3 font-medium w-40">Best use case</th>
              <th className="pb-3 font-medium">Notes (editable)</th>
            </tr>
          </thead>
          <tbody>
            {coins.map((coin) => (
              <tr
                key={coin.id}
                className="border-b border-input hover:bg-accent/50 transition-colors"
              >
                <td className="py-3 font-medium">{coin.token}</td>
                <td className="py-3">{coin.network}</td>
                <td className="py-3">
                  <Select
                    value={coin.typicalFeeLevel}
                    onValueChange={(v) =>
                      saveCoin(
                        coin,
                        "typicalFeeLevel",
                        v as TransactionCoin["typicalFeeLevel"],
                      )
                    }
                    className="w-full mb-0 p-0 border-none bg-transparent text-sm"
                  >
                    {FEE_LEVELS.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </Select>
                </td>
                <td className="py-3">
                  <Input
                    value={coin.settlementSpeed}
                    onValueChange={(v) => saveCoin(coin, "settlementSpeed", v)}
                    className="w-full p-0 border-none bg-transparent text-sm"
                    label=""
                  />
                </td>
                <td className="py-3">
                  <Input
                    value={coin.merchantAcceptance}
                    onValueChange={(v) =>
                      saveCoin(coin, "merchantAcceptance", v)
                    }
                    className="w-full p-0 border-none bg-transparent text-sm"
                    label=""
                  />
                </td>
                <td className="py-3">
                  <Input
                    value={coin.bestUseCase}
                    onValueChange={(v) => saveCoin(coin, "bestUseCase", v)}
                    className="w-full p-0 border-none bg-transparent text-sm"
                    label=""
                  />
                </td>
                <td className="py-3 text-muted-foreground max-w-[300px]">
                  <Input
                    value={coin.notes}
                    onValueChange={(v) => saveCoin(coin, "notes", v)}
                    className="w-full p-0 border-none bg-transparent text-sm"
                    label=""
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Card className="p-4">
        <h2 className="text-lg font-bold mb-3">Recommendations</h2>
        <div className="space-y-3">
          {RECOMMENDATIONS.map((rec) => (
            <div
              key={rec.title}
              className="p-3 rounded border border-input bg-background"
            >
              <div className="font-medium">{rec.title}</div>
              <div className="text-sm font-semibold">{rec.coin}</div>
              <div className="text-sm text-muted-foreground mt-1">
                {rec.reason}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
