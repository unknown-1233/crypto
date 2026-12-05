import Link from "next/link"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"

export default function Home() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Zero-Cost Crypto Side Hustle Tracker</h1>
        <p className="text-muted-foreground mt-2">
          A planning and tracking dashboard for low and zero-upfront-cost crypto side hustles:
          airdrop farming, learn-to-earn quests, testnet tasks, and choosing coins for actual
          transactions.
        </p>
      </div>

      <Card className="p-6 border-amber-100 bg-amber-50/40">
        <h3 className="text-sm font-bold text-amber-800 mb-2">Important disclaimer</h3>
        <p className="text-sm text-amber-800/90 mb-2">
          Not financial advice. Airdrops are uncertain. Never share seed phrases or private keys.
        </p>
        <ul className="list-disc list-inside text-sm text-amber-800/90 space-y-1">
          <li>Planning and tracking tool only.</li>
          <li>No wallet connection, no private keys, no seed phrases.</li>
          <li>No transaction signing, no trading, no bot automation.</li>
          <li>Data is stored in your private Supabase account.</li>
        </ul>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 hover:border-primary/50 transition-colors">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <span className="text-sm">🪂</span>
            </div>
            <h3 className="text-sm font-bold">Airdrop / Quest Tracker</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Track projects, status, confidence, effort, rewards, risk notes, and requirements.
            Wallet labels only.
          </p>
          <Link href="/tracker" className="inline-flex items-center gap-1 text-sm text-primary hover:underline font-medium">
            Open tracker &rarr;
          </Link>
        </Card>
        <Card className="p-6 hover:border-primary/50 transition-colors">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <span className="text-sm">💱</span>
            </div>
            <h3 className="text-sm font-bold">Coin Comparator</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Compare USDT/USDC on Tron, BNB, Solana, SOL, LTC, XRP, BTC for payments.
          </p>
          <Link href="/coins" className="inline-flex items-center gap-1 text-sm text-primary hover:underline font-medium">
            Open comparator &rarr;
          </Link>
        </Card>
        <Card className="p-6 hover:border-primary/50 transition-colors">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <span className="text-sm">📋</span>
            </div>
            <h3 className="text-sm font-bold">Activity Log &amp; Safety</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Log time and fees to review real ROI. Acknowledge safety rules.
          </p>
          <Link href="/log" className="inline-flex items-center gap-1 text-sm text-primary hover:underline font-medium">
            Open log &rarr;
          </Link>
        </Card>
      </div>

      <div className="pt-8">
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-medium border border-transparent bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
        >
          Sign in to start tracking
        </Link>{" "}
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-medium border border-solid border-input px-5 py-3 text-sm font-medium text-muted-foreground shadow-sm hover:bg-accent transition-colors"
        >
          View dashboard
        </Link>
      </div>
    </div>
  )
}
