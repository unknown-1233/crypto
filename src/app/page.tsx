import Link from "next/link"
import { Card } from "@/components/ui/Card"

export default function Home() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Zero-Cost Crypto Side Hustle Tracker</h1>
        <p className="text-muted-foreground">
          A local-first planning and tracking dashboard for low and
          zero-upfront-cost crypto side hustles: airdrop farming, learn-to-earn
          quests, testnet tasks, and choosing coins for actual transactions.
        </p>
      </div>

      <Card className="p-6 border-amber-100 bg-amber-50/40">
        <h3 className="text-sm font-bold text-amber-800 mb-2">Important disclaimer</h3>
        <p className="text-sm text-amber-800/90 mb-2">
          Not financial advice. Airdrops are uncertain. Never share seed
          phrases or private keys.
        </p>
        <ul className="list-disc list-inside text-sm text-amber-800/90 space-y-1">
          <li>Planning and tracking tool only.</li>
          <li>No wallet connection, no private keys, no seed phrases.</li>
          <li>No transaction signing, no trading, no bot automation.</li>
          <li>Data is stored in your private Supabase account.</li>
        </ul>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <h3 className="text-sm font-bold mb-2">Airdrop / Quest Tracker</h3>
          <p className="text-xs text-muted-foreground mb-3">
            Track projects, status, confidence, effort, rewards, risk notes, and
            requirements. Wallet labels only.
          </p>
          <Link href="/tracker" className="text-sm text-primary hover:underline">
            Open tracker &rarr;
          </Link>
        </Card>
        <Card className="p-4">
          <h3 className="text-sm font-bold mb-2">Coin Comparator</h3>
          <p className="text-xs text-muted-foreground mb-3">
            Compare USDT/USDC on Tron, BNB, Solana, SOL, LTC, XRP, BTC for
            payments.
          </p>
          <Link href="/coins" className="text-sm text-primary hover:underline">
            Open comparator &rarr;
          </Link>
        </Card>
        <Card className="p-4">
          <h3 className="text-sm font-bold mb-2">Activity Log &amp; Safety</h3>
          <p className="text-xs text-muted-foreground mb-3">
            Log time and fees to review real ROI. Acknowledge safety rules.
          </p>
          <Link href="/log" className="text-sm text-primary hover:underline">
            Open log &rarr;
          </Link>
        </Card>
      </div>

      <div className="pt-6">
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-medium border border-transparent bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          Sign in to start tracking
        </Link>{" "}
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-medium border border-solid border-input px-4 py-2 text-sm font-medium text-muted-foreground shadow-sm hover:bg-accent"
        >
          View dashboard
        </Link>
      </div>
    </div>
  )
}
