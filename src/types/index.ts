export type Category =
  | "Airdrop"
  | "Learn-to-Earn"
  | "Testnet"
  | "Points Program"
  | "P2E"
  | "DePIN"
  | "Other";

export type Status =
  | "Researching"
  | "Active"
  | "Completed"
  | "Claimed"
  | "Expired"
  | "Skipped";

export type Confidence = "Confirmed" | "Highly Probable" | "Speculative";

export type Effort = "Low" | "Medium" | "High";

export interface Opportunity {
  id: string;
  projectName: string;
  category: Category;
  chain: string;
  status: Status;
  confidence: Confidence;
  effort: Effort;
  estimatedTime: string;
  estimatedReward: string;
  riskNotes: string;
  requirements: string[];
  officialLink: string;
  walletLabel: string;
  deadline: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLogEntry {
  id: string;
  date: string;
  project: string;
  walletLabel: string;
  actionTaken: string;
  timeSpent: string;
  gasFeeSpent: string;
  resultStatus: string;
  notes: string;
}

export interface TransactionCoin {
  id: string;
  token: string;
  network: string;
  typicalFeeLevel: "Low" | "Medium" | "High";
  settlementSpeed: string;
  merchantAcceptance: string;
  bestUseCase: string;
  notes: string;
}

export interface SafetyRule {
  id: string;
  text: string;
  acknowledged: boolean;
}

export type SortDirection = "asc" | "desc";
