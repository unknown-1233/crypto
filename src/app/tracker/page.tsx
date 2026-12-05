"use client"

import { useEffect, useState, useCallback, useMemo } from "react"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import {
  listOpportunities,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
} from "@/lib/db"
import type {
  Opportunity,
  Category,
  Status,
  Confidence,
  Effort,
} from "@/types"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { Checkbox } from "@/components/ui/Checkbox"
import { Badge } from "@/components/ui/Card"

const CATEGORIES: Category[] = [
  "Airdrop",
  "Learn-to-Earn",
  "Testnet",
  "Points Program",
  "P2E",
  "DePIN",
  "Other",
]
const STATUSES: Status[] = [
  "Researching",
  "Active",
  "Completed",
  "Claimed",
  "Expired",
  "Skipped",
]
const CONFIDENCES: Confidence[] = ["Confirmed", "Highly Probable", "Speculative"]
const EFFORTS: Effort[] = ["Low", "Medium", "High"]

function emptyOpportunity(): Partial<Opportunity> {
  return {
    projectName: "",
    category: "Airdrop",
    chain: "",
    status: "Researching",
    confidence: "Speculative",
    effort: "Medium",
    estimatedTime: "",
    estimatedReward: "",
    riskNotes: "",
    requirements: [""],
    officialLink: "",
    walletLabel: "",
    deadline: "",
    notes: "",
    createdAt: "",
    updatedAt: "",
  }
}

function hasUpfrontDepositWarning(o: Opportunity): boolean {
  const text = `${o.riskNotes} ${o.requirements.join(" ")} ${o.notes}`.toLowerCase()
  return text.includes("upfront deposit") || text.includes("deposit required")
}

function hasUnknownContractWarning(o: Opportunity): boolean {
  const text = `${o.riskNotes} ${o.notes}`.toLowerCase()
  return text.includes("unknown contract")
}

export default function TrackerPage() {
  const supabase = useMemo(() => createBrowserSupabaseClient(), [])
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Opportunity>>(emptyOpportunity())
  const [filterCategory, setFilterCategory] = useState<Category | "All">("All")
  const [filterStatus, setFilterStatus] = useState<Status | "All">("All")
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<keyof Opportunity>("updatedAt")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")
  const [showWarningsOnly, setShowWarningsOnly] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      setLoading(true)
      try {
        const data = await listOpportunities(supabase)
        if (mounted) setOpportunities(data)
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
      const data = await listOpportunities(supabase)
      setOpportunities(data)
    } finally {
      setLoading(false)
    }
  }, [supabase])

  const filtered = useMemo(() => {
    let list = [...opportunities]
    if (filterCategory !== "All") {
      list = list.filter((o) => o.category === filterCategory)
    }
    if (filterStatus !== "All") {
      list = list.filter((o) => o.status === filterStatus)
    }
    if (search) {
      const s = search.toLowerCase()
      list = list.filter(
        (o) =>
          o.projectName.toLowerCase().includes(s) ||
          o.chain.toLowerCase().includes(s) ||
          o.walletLabel.toLowerCase().includes(s) ||
          o.notes.toLowerCase().includes(s),
      )
    }
    if (showWarningsOnly) {
      list = list.filter(
        (o) => hasUpfrontDepositWarning(o) || hasUnknownContractWarning(o),
      )
    }
    list.sort((a, b) => {
      const av = a[sortBy]
      const bv = b[sortBy]
      if (av < bv) return sortDir === "asc" ? -1 : 1
      if (av > bv) return sortDir === "asc" ? 1 : -1
      return 0
    })
    return list
  }, [opportunities, filterCategory, filterStatus, search, showWarningsOnly, sortBy, sortDir])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const now = new Date().toISOString()
    const next: Opportunity = {
      id: editingId || crypto.randomUUID(),
      projectName: form.projectName || "",
      category: form.category as Category,
      chain: form.chain || "",
      status: form.status as Status,
      confidence: form.confidence as Confidence,
      effort: form.effort as Effort,
      estimatedTime: form.estimatedTime || "",
      estimatedReward: form.estimatedReward || "",
      riskNotes: form.riskNotes || "",
      requirements: (form.requirements || [""]).filter(Boolean),
      officialLink: form.officialLink || "",
      walletLabel: form.walletLabel || "",
      deadline: form.deadline || "",
      notes: form.notes || "",
      createdAt: editingId
        ? opportunities.find((o) => o.id === editingId)?.createdAt || now
        : now,
      updatedAt: now,
    }
    try {
      if (editingId) {
        await updateOpportunity(supabase, editingId, next)
      } else {
        await createOpportunity(supabase, next)
      }
      setForm(emptyOpportunity())
      setEditingId(null)
      setOpen(false)
      await refresh()
    } catch (err) {
      alert("Save failed: " + (err as Error).message)
    }
  }

  const handleEdit = (o: Opportunity) => {
    setEditingId(o.id)
    setForm({ ...o })
    setOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this opportunity?")) return
    try {
      await deleteOpportunity(supabase, id)
      await refresh()
    } catch (err) {
      alert("Delete failed: " + (err as Error).message)
    }
  }

  const handleRequirementChange = (index: number, value: string) => {
    const reqs = [...(form.requirements || [])]
    reqs[index] = value
    setForm({ ...form, requirements: reqs })
  }
  const addRequirement = () => {
    setForm({ ...form, requirements: [...(form.requirements || []), ""] })
  }
  const removeRequirement = (index: number) => {
    const reqs = [...(form.requirements || [])]
    reqs.splice(index, 1)
    setForm({ ...form, requirements: reqs })
  }

  const statusColor: Record<Status, string> = {
    Researching: "bg-blue-100 text-blue-800",
    Active: "bg-green-100 text-green-800",
    Completed: "bg-emerald-100 text-emerald-800",
    Claimed: "bg-purple-100 text-purple-800",
    Expired: "bg-orange-100 text-orange-800",
    Skipped: "bg-gray-100 text-gray-800",
  }

  if (loading) {
    return <div className="py-10 text-center">Loading…</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Airdrop / Quest Tracker</h1>
          <p className="text-muted-foreground">
            Organize your opportunities in Supabase. Wallet labels only — no
            addresses or keys.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>Add Opportunity</Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <Select
            label="Category"
            value={filterCategory}
            onValueChange={(v) => setFilterCategory(v as Category | "All")}
          >
            <option value="All">All</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Select
            label="Status"
            value={filterStatus}
            onValueChange={(v) => setFilterStatus(v as Status | "All")}
          >
            <option value="All">All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
          <Input
            label="Search"
            value={search}
            onValueChange={(v) => setSearch(v)}
            placeholder="Project, chain, wallet label…"
          />
          <Checkbox
            label="Warnings only (deposit / unknown contract)"
            checked={showWarningsOnly}
            onCheckedChange={setShowWarningsOnly}
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
          <span>Sort by:</span>
          <Select
            label="Sort field"
            value={sortBy}
            onValueChange={(v) => setSortBy(v as keyof Opportunity)}
            className="w-32 mb-0"
          >
            {[...CATEGORIES, ...STATUSES, "projectName", "chain", "status", "confidence", "effort", "deadline", "updatedAt"].map(
              (k) => (
                <option key={k} value={k}>{k}</option>
              ),
            )}
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
            className="px-2"
          >
            {sortDir === "asc" ? "&#8593;" : "&#8595;"}
          </Button>
        </div>
      </Card>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-muted-foreground border-b border-input">
              <th className="pb-3 font-medium">Project</th>
              <th className="pb-3 font-medium w-20">Category</th>
              <th className="pb-3 font-medium w-20">Chain</th>
              <th className="pb-3 font-medium w-20">Status</th>
              <th className="pb-3 font-medium w-20">Confidence</th>
              <th className="pb-3 font-medium w-16">Effort</th>
              <th className="pb-3 font-medium w-20">Reward</th>
              <th className="pb-3 font-medium w-20">Deadline</th>
              <th className="pb-3 font-medium w-24 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr
                key={o.id}
                className="border-b border-input hover:bg-accent/50 transition-colors"
              >
                <td className="py-3">
                  <div className="font-medium">{o.projectName}</div>
                  <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                    {o.notes}
                  </div>
                </td>
                <td className="py-3">
                  <Badge variant="outline">{o.category}</Badge>
                </td>
                <td className="py-3">{o.chain}</td>
                <td className="py-3">
                  <Badge variant="default" className={statusColor[o.status]}>
                    {o.status}
                  </Badge>
                </td>
                <td className="py-3">{o.confidence}</td>
                <td className="py-3">{o.effort}</td>
                <td className="py-3 text-muted-foreground">{o.estimatedReward}</td>
                <td className="py-3">
                  {o.deadline || <span className="text-muted-foreground">&#8212;</span>}
                </td>
                <td className="py-3 text-right">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(o)}>
                    Edit
                  </Button>{" "}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(o.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="py-6 text-center text-muted-foreground">
                  No opportunities match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {opportunities.length > 0 &&
        (hasUpfrontDepositWarning(opportunities[0]) ||
          opportunities.some(
            (o) => hasUpfrontDepositWarning(o) || hasUnknownContractWarning(o),
          )) && (
        <Card className="border-amber-100 bg-amber-50/40 p-4">
          <div className="flex items-start gap-2">
            <span className="text-amber-600">&#9888;</span>
            <p className="text-sm text-amber-800/90">
              Some listings mention upfront deposits or unknown contracts. Never
              pay an upfront deposit for an airdrop or &#8220;job&#8221;.
            </p>
          </div>
        </Card>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div
          className={
            open
              ? "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
              : "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 hidden"
          }
        >
          <Card className="w-full max-w-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">
                {editingId ? "Edit Opportunity" : "Add Opportunity"}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Project name *"
                value={form.projectName || ""}
                onValueChange={(v) => setForm({ ...form, projectName: v })}
                required
              />
              <Select
                label="Category"
                value={form.category || "Airdrop"}
                onValueChange={(v) =>
                  setForm({ ...form, category: v as Category })
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
              <Input
                label="Chain / network"
                value={form.chain || ""}
                onValueChange={(v) => setForm({ ...form, chain: v })}
              />
              <Select
                label="Status"
                value={form.status || "Researching"}
                onValueChange={(v) =>
                  setForm({ ...form, status: v as Status })
                }
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
              <Select
                label="Confidence"
                value={form.confidence || "Speculative"}
                onValueChange={(v) =>
                  setForm({ ...form, confidence: v as Confidence })
                }
              >
                {CONFIDENCES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
              <Select
                label="Effort level"
                value={form.effort || "Medium"}
                onValueChange={(v) => setForm({ ...form, effort: v as Effort })}
              >
                {EFFORTS.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </Select>
              <Input
                label="Estimated time required"
                value={form.estimatedTime || ""}
                onValueChange={(v) => setForm({ ...form, estimatedTime: v })}
              />
              <Input
                label="Estimated reward range"
                value={form.estimatedReward || ""}
                onValueChange={(v) => setForm({ ...form, estimatedReward: v })}
              />
            </div>
            <Input
              label="Risk notes"
              value={form.riskNotes || ""}
              onValueChange={(v) => setForm({ ...form, riskNotes: v })}
            />
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Requirements checklist
              </label>
              <div className="space-y-2">
                {(form.requirements || [""]).map((req, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      value={req}
                      onValueChange={(v) => handleRequirementChange(i, v)}
                      placeholder="Requirement"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => removeRequirement(i)}
                      className="p-1 -ml-1"
                    >
                      &#215;
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addRequirement}
                >
                  Add requirement
                </Button>
              </div>
            </div>
            <Input
              label="Official link"
              value={form.officialLink || ""}
              onValueChange={(v) => setForm({ ...form, officialLink: v })}
            />
            <Input
              label="Wallet label (label only, never an address or key)"
              value={form.walletLabel || ""}
              onValueChange={(v) => setForm({ ...form, walletLabel: v })}
            />
            <Input
              type="date"
              label="Deadline / next action date"
              value={form.deadline || ""}
              onValueChange={(v) => setForm({ ...form, deadline: v })}
            />
            <Input
              label="Notes"
              value={form.notes || ""}
              onValueChange={(v) => setForm({ ...form, notes: v })}
            />
            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Opportunity</Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  )
}

