"use client"

import { useState, useEffect, useMemo } from "react"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import {
  listSafetyAcknowledgements,
  acknowledgeSafetyItem,
} from "@/lib/db"
import type { SafetyRule } from "@/types"
import { Card } from "@/components/ui/Card"
import { Checkbox } from "@/components/ui/Checkbox"

const DEFAULT_RULES: SafetyRule[] = [
  {
    id: "s1",
    text: "Never enter a seed phrase or private key anywhere.",
    acknowledged: false,
  },
  {
    id: "s2",
    text: "Use a separate wallet with minimal funds.",
    acknowledged: false,
  },
  {
    id: "s3",
    text: "Never pay an upfront deposit for a job or airdrop.",
    acknowledged: false,
  },
  {
    id: "s4",
    text: "Verify official links before connecting or transacting.",
    acknowledged: false,
  },
  {
    id: "s5",
    text: "Avoid spammy automated transactions.",
    acknowledged: false,
  },
  {
    id: "s6",
    text: "Track time and fees so you know real ROI.",
    acknowledged: false,
  },
]

export default function SafetyPage() {
  const supabase = useMemo(() => createBrowserSupabaseClient(), [])
  const [acknowledgedKeys, setAcknowledgedKeys] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setLoading(true)
      try {
        const keys = await listSafetyAcknowledgements(supabase)
        if (mounted) setAcknowledgedKeys(keys)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [supabase])

  const toggle = useMemo(
    () =>
      (itemKey: string) => {
        const next = new Set(acknowledgedKeys)
        if (next.has(itemKey)) next.delete(itemKey)
        else next.add(itemKey)
        setAcknowledgedKeys(next)
        acknowledgeSafetyItem(supabase, itemKey, next.has(itemKey))
      },
    [supabase, acknowledgedKeys],
  )

  const acknowledgedCount = acknowledgedKeys.size
  const allAcknowledged = acknowledgedCount === DEFAULT_RULES.length

  if (loading) {
    return <div className="py-10 text-center">Loading…</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Safety Checklist</h1>
        <p className="text-muted-foreground">
          Read and acknowledge each rule. This tracker never asks for keys or
          seed phrases — you should not either.
        </p>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="text-sm font-semibold">{acknowledgedCount}</div>
          <span className="text-xs text-muted-foreground">of {DEFAULT_RULES.length} rules acknowledged</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              allAcknowledged ? "bg-emerald-500" : "bg-primary"
            }`}
            style={{ width: `${(acknowledgedCount / DEFAULT_RULES.length) * 100}%` }}
          />
        </div>

        <div className="space-y-3 mt-4">
          {DEFAULT_RULES.map((rule) => (
            <Checkbox
              key={rule.id}
              label={rule.text}
              checked={acknowledgedKeys.has(rule.id)}
              onCheckedChange={() => toggle(rule.id)}
            />
          ))}
        </div>

        {allAcknowledged && (
          <div className="mt-4 p-3 rounded border border-emerald-200 bg-emerald-50/50 text-emerald-800 text-sm font-medium">
            All safety rules acknowledged. Stay safe.
          </div>
        )}
      </Card>

      <Card className="border-amber-100 bg-amber-50/40 p-6">
        <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-3">Why this matters</h3>
        <ul className="list-disc list-inside text-sm text-amber-800/90 space-y-2">
          <li>This is a planning and tracking tool only.</li>
          <li>It does not connect to wallets, sign transactions, or store private keys.</li>
          <li>Airdrops are uncertain &mdash; never share seed phrases or private keys.</li>
          <li>Not financial advice.</li>
        </ul>
      </Card>
    </div>
  )
}
