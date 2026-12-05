"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  createBrowserSupabaseClient,
} from "@/lib/supabase/browser"
import {
  ensureProfile,
  getProfile,
  listOpportunities,
  listActivityLogs,
  markOnboardingCompleted,
  clearUserData,
} from "@/lib/db"
import { seedOnboarding } from "@/lib/db/onboarding"
import { exportDataFromDb, importDataToDb } from "@/lib/db/import-export"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import type { Opportunity, ActivityLogEntry } from "@/types"
import { DashboardCard } from "@/components/dashboard/DashboardCard"

const DISCLAIMER =
  "Not financial advice. Airdrops are uncertain. Never share seed phrases or private keys."

export default function DashboardPage() {
  const router = useRouter()
  const supabase = useMemo(() => createBrowserSupabaseClient(), [])
  const [loading, setLoading] = useState(true)
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [logs, setLogs] = useState<ActivityLogEntry[]>([])
  const [importOpen, setImportOpen] = useState(false)
  const [importJson, setImportJson] = useState("")
  const [clearOpen, setClearOpen] = useState(false)
  const [importError, setImportError] = useState("")

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        await ensureProfile(supabase)
        const profile = await getProfile(supabase)
        if (!profile || !profile.onboarding_completed) {
          await seedOnboarding(supabase)
          await markOnboardingCompleted(supabase)
        }
        const [opts, lg] = await Promise.all([
          listOpportunities(supabase),
          listActivityLogs(supabase),
        ])
        if (mounted) {
          setOpportunities(opts)
          setLogs(lg)
        }
      } catch (err) {
        console.error("Dashboard init failed", err)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [supabase])

  const activeCount = opportunities.filter(
    (o) => o.status === "Active",
  ).length
  const completedCount = opportunities.filter(
    (o) => o.status === "Completed" || o.status === "Claimed",
  ).length
  const riskFlags = opportunities.filter(
    (o) =>
      o.riskNotes.toLowerCase().includes("deposit") ||
      o.riskNotes.toLowerCase().includes("unknown contract"),
  ).length
  const totalTimeSpent = logs.reduce((sum, log) => {
    const match = log.timeSpent.match(/(\d+)\s*min/i)
    return sum + (match ? parseInt(match[1], 10) : 0)
  }, 0)

  const handleExport = async () => {
    try {
      const json = await exportDataFromDb(supabase)
      const blob = new Blob([json], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "zero-cost-crypto-tracker-export.json"
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      alert("Export failed: " + (err as Error).message)
    }
  }

  const handleImport = async () => {
    setImportError("")
    try {
      await importDataToDb(supabase, importJson)
      setImportOpen(false)
      setImportJson("")
      // Refresh data
      const [opts, lg] = await Promise.all([
        listOpportunities(supabase),
        listActivityLogs(supabase),
      ])
      setOpportunities(opts)
      setLogs(lg)
    } catch (err) {
      setImportError((err as Error).message)
    }
  }

  const handleClear = async () => {
    try {
      await clearUserData(supabase)
      setOpportunities([])
      setLogs([])
      setClearOpen(false)
      window.location.reload()
    } catch (err) {
      alert("Clear failed: " + (err as Error).message)
    }
  }

  if (loading) {
    return (
      <div className="py-10 text-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Track your zero-cost crypto side hustles in Supabase. Data is scoped
          to your signed-in account.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Active Opportunities"
          value={activeCount.toString()}
          subtitle="Marked as Active"
        />
        <DashboardCard
          title="Estimated Hours/Week"
          value="~5-10"
          subtitle="Self-reported estimate"
        />
        <DashboardCard
          title="Completed / Claimed"
          value={completedCount.toString()}
          subtitle="Finished opportunities"
          variant="success"
        />
        <DashboardCard
          title="Risk Flags"
          value={riskFlags.toString()}
          subtitle="Deposit or unknown contract warnings"
          variant={riskFlags > 0 ? "warning" : "default"}
        />
        <DashboardCard
          title="Activity Log Entries"
          value={logs.length.toString()}
          subtitle={`${totalTimeSpent} mins logged`}
        />
      </div>

      <Card className="border-amber-100 bg-amber-50/40">
        <div className="flex items-start gap-3">
          <span className="text-amber-600">&#9888;</span>
          <p className="text-sm text-amber-800/90">{DISCLAIMER}</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="col-span-1 lg:col-span-1">
          <h2 className="text-lg font-bold mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {logs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-2 p-2 rounded border border-input bg-background text-sm"
              >
                <span className="text-muted-foreground">{log.date.slice(0, 10)}</span>{" "}
                <span className="font-medium">{log.project}</span>{" — "}
                <span>{log.actionTaken}</span>
              </div>
            ))}
            {logs.length === 0 && (
              <p className="text-sm text-muted-foreground">No activity logged yet.</p>
            )}
          </div>
        </section>

        <section className="col-span-1 lg:col-span-1">
          <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Button onClick={() => router.push("/tracker")}>
              Add Opportunity
            </Button>
            <Button variant="outline" onClick={() => router.push("/log")}>
              Log Activity
            </Button>
            <Button variant="outline" onClick={() => router.push("/safety")}>
              Review Safety Checklist
            </Button>
          </div>
        </section>
      </div>

      <Card className="p-4">
        <h2 className="text-lg font-bold mb-3">Import / Export</h2>
        <p className="text-sm text-muted-foreground mb-3">
          Export all your data to a JSON file, or import a previously exported
          file to restore it.
        </p>
        <div className="flex gap-2">
          <Button onClick={handleExport}>Export to JSON</Button>
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            Import from JSON
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setClearOpen(true)}
          >
            Clear all data
          </Button>
        </div>
        {importError && (
          <div className="mt-3 p-3 rounded border border-destructive bg-destructive/10 text-destructive text-sm">
            {importError}
          </div>
        )}

        <div
          className={
            importOpen
              ? "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
              : "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 hidden"
          }
        >
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4">Import data</h3>
            <Input
              label="Paste JSON export"
              value={importJson}
              onValueChange={(v) => setImportJson(v)}
              className="mb-4"
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setImportOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleImport}>Import</Button>
            </div>
          </Card>
        </div>

        <div
          className={
            clearOpen
              ? "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
              : "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 hidden"
          }
        >
          <Card className="w-full max-w-sm p-6">
            <h3 className="text-lg font-bold mb-2">Clear all data?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              This cannot be undone. All your opportunities, logs, coins, and
              safety data will be permanently deleted from Supabase.
            </p>
            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setClearOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleClear}>
                Clear all data
              </Button>
            </div>
          </Card>
        </div>
      </Card>
    </div>
  )
}
