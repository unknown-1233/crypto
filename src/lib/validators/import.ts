import { z } from "zod"

export const categorySchema = z.enum([
  "Airdrop",
  "Learn-to-Earn",
  "Testnet",
  "Points Program",
  "P2E",
  "DePIN",
  "Other",
])

export const statusSchema = z.enum([
  "Researching",
  "Active",
  "Completed",
  "Claimed",
  "Expired",
  "Skipped",
])

export const confidenceSchema = z.enum([
  "Confirmed",
  "Highly Probable",
  "Speculative",
])

export const effortSchema = z.enum(["Low", "Medium", "High"])

export const opportunitySchema = z.object({
  id: z.string().optional(),
  projectName: z.string().min(1),
  category: categorySchema,
  chain: z.string(),
  status: statusSchema,
  confidence: confidenceSchema,
  effort: effortSchema,
  estimatedTime: z.string(),
  estimatedReward: z.string(),
  riskNotes: z.string(),
  requirements: z.array(z.string()),
  officialLink: z.string().url().or(z.literal("")),
  walletLabel: z.string(),
  deadline: z.string(),
  notes: z.string(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
})

export const activityLogSchema = z.object({
  id: z.string().optional(),
  date: z.string(),
  project: z.string().min(1),
  walletLabel: z.string(),
  actionTaken: z.string().min(1),
  timeSpent: z.string(),
  gasFeeSpent: z.string(),
  resultStatus: z.string(),
  notes: z.string(),
})

export const coinSchema = z.object({
  id: z.string().optional(),
  token: z.string().min(1),
  network: z.string().min(1),
  typicalFeeLevel: z.enum(["Low", "Medium", "High"]),
  settlementSpeed: z.string(),
  merchantAcceptance: z.string(),
  bestUseCase: z.string(),
  notes: z.string(),
})

export const safetyItemSchema = z.object({
  id: z.string(),
  text: z.string(),
  acknowledged: z.boolean(),
})

export const importFileSchema = z.object({
  opportunities: z.array(opportunitySchema).optional(),
  activityLogs: z.array(activityLogSchema).optional(),
  coins: z.array(coinSchema).optional(),
  safety: z.array(safetyItemSchema).optional(),
  exportedAt: z.string().optional(),
})

export type ImportFile = z.infer<typeof importFileSchema>
