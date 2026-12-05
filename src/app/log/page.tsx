"use client"

import { useState, useCallback, useEffect, useMemo } from "react"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import {
  listActivityLogs,
  createActivityLog,
  updateActivityLog,
  deleteActivityLog,
} from "@/lib/db"
import type { ActivityLogEntry } from "@/types"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"

const ACTIONS = [
  "Claimed airdrop",
  "Completed quest",
  "Bridge transaction",
  "Swapped tokens",
  "Deposited",
  "Withdrew",
  "Testnet faucet",
  "Other",
]
const RESULTS = ["Success", "Pending", "Failed", "Skipped"]

function emptyEntry(): Partial<ActivityLogEntry> {
  return {
    date: "",
    project: "",
    walletLabel: "",
    actionTaken: "",
    timeSpent: "",
    gasFeeSpent: "",
    resultStatus: "Success",
    notes: "",
  }
}

export default function LogPage() {
  const supabase = useMemo(() => createBrowserSupabaseClient(), [])
  const [logs, setLogs] = useState<ActivityLogEntry[]>([])
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<ActivityLogEntry>>(emptyEntry())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setLoading(true)
      try {
        const data = await listActivityLogs(supabase)
        if (mounted) setLogs(data)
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
      const data = await listActivityLogs(supabase)
      setLogs(data)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const next: ActivityLogEntry = {
      id: editingId || crypto.randomUUID(),
      date: form.date || new Date().toISOString().slice(0, 10),
      project: form.project || "",
      walletLabel: form.walletLabel || "",
      actionTaken: form.actionTaken || "",
      timeSpent: form.timeSpent || "",
      gasFeeSpent: form.gasFeeSpent || "",
      resultStatus: (form.resultStatus as
        | "Success"
        | "Pending"
        | "Failed"
        | "Skipped") || "Success",
      notes: form.notes || "",
    }
    try {
      if (editingId) {
        await updateActivityLog(supabase, editingId, next)
      } else {
        await createActivityLog(supabase, next)
      }
      setForm(emptyEntry())
      setEditingId(null)
      setOpen(false)
      await refresh()
    } catch (err) {
      alert("Save failed: " + (err as Error).message)
    }
  }

  const handleEdit = (l: ActivityLogEntry) => {
    setEditingId(l.id)
    setForm({ ...l })
    setOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this log entry?")) return
    try {
      await deleteActivityLog(supabase, id)
      await refresh()
    } catch (err) {
      alert("Delete failed: " + (err as Error).message)
    }
  }

  const totalTime = logs.reduce((sum, l) => {
    const m = l.timeSpent.match(/(\d+)\s*min/i)
    return sum + (m ? parseInt(m[1], 10) : 0)
  }, 0)
  const totalFees = logs.reduce((sum, l) => {
    const m = l.gasFeeSpent.match(/[\d.]+/)
    return sum + (m ? parseFloat(m[0]) : 0)
  }, 0)

  if (loading) {
    return <div className="py-10 text-center">Loading…</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Activity Log</h1>
          <p className="text-muted-foreground">
            Log actions in Supabase to avoid sybil-like repetition and review
            real ROI. Wallet labels only.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>Log Activity</Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-2xl font-bold">{logs.length}</div>
            <div className="text-xs text-muted-foreground">Entries</div>
          </div>
          <div>
            <div className="text-2xl font-bold">{totalTime} min</div>
            <div className="text-xs text-muted-foreground">Time spent</div>
          </div>
          <div>
            <div className="text-2xl font-bold">${totalFees.toFixed(2)}</div>
            <div className="text-xs text-muted-foreground">Fees spent</div>
          </div>
          <div>
            <div className="text-2xl font-bold">
              {logs.filter((l) => l.resultStatus === "Success").length}
            </div>
            <div className="text-xs text-muted-foreground">Successful</div>
          </div>
        </div>
      </Card>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-muted-foreground border-b border-input">
              <th className="pb-3 font-medium w-20">Date</th>
              <th className="pb-3 font-medium">Project</th>
              <th className="pb-3 font-medium w-24">Wallet label</th>
              <th className="pb-3 font-medium w-32">Action</th>
              <th className="pb-3 font-medium w-16">Time</th>
              <th className="pb-3 font-medium w-16">Fee</th>
              <th className="pb-3 font-medium w-20">Result</th>
              <th className="pb-3 font-medium w-24 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr
                key={l.id}
                className="border-b border-input hover:bg-accent/50 transition-colors"
              >
                <td className="py-3">{l.date}</td>
                <td className="py-3 font-medium">{l.project}</td>
                <td className="py-3 text-muted-foreground">{l.walletLabel}</td>
                <td className="py-3">{l.actionTaken}</td>
                <td className="py-3">{l.timeSpent}</td>
                <td className="py-3">{l.gasFeeSpent}</td>
                <td className="py-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${
                      l.resultStatus === "Success"
                        ? "border-emerald-200 bg-emerald-50/50 text-emerald-800"
                        : l.resultStatus === "Failed"
                          ? "border-destructive bg-destructive/10 text-destructive"
                          : "border-input"
                    }`}
                  >
                    {l.resultStatus}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(l)}>
                    Edit
                  </Button>{" "}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(l.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={8} className="py-6 text-center text-muted-foreground">
                  No activity logged yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div
          className={
            open
              ? "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
              : "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 hidden"
          }
        >
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">
                {editingId ? "Edit Log Entry" : "Log Activity"}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Date"
                type="date"
                value={form.date || ""}
                onValueChange={(v) => setForm({ ...form, date: v })}
              />
              <Input
                label="Project"
                value={form.project || ""}
                onValueChange={(v) => setForm({ ...form, project: v })}
              />
              <Input
                label="Wallet label"
                value={form.walletLabel || ""}
                onValueChange={(v) => setForm({ ...form, walletLabel: v })}
              />
              <Select
                label="Action taken"
                value={form.actionTaken || ""}
                onValueChange={(v) => setForm({ ...form, actionTaken: v })}
              >
                <option value="">Select action</option>
                {ACTIONS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
                <option value="Other">Other</option>
              </Select>
              <Input
                label="Time spent (e.g. 30 mins)"
                value={form.timeSpent || ""}
                onValueChange={(v) => setForm({ ...form, timeSpent: v })}
              />
              <Input
                label="Gas/fee spent (e.g. $0.15)"
                value={form.gasFeeSpent || ""}
                onValueChange={(v) => setForm({ ...form, gasFeeSpent: v })}
              />
              <Select
                label="Result / status"
                value={form.resultStatus || "Success"}
                onValueChange={(v) => setForm({ ...form, resultStatus: v })}
              >
                {RESULTS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>
            </div>
            <Input
              label="Notes"
              value={form.notes || ""}
              onValueChange={(v) => setForm({ ...form, notes: v })}
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Log Entry</Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  )
}

