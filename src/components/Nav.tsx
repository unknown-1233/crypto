"use client"

import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import { Button } from "@/components/ui/Button"

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/tracker", label: "Tracker" },
  { href: "/coins", label: "Coin Comparator" },
  { href: "/log", label: "Activity Log" },
  { href: "/safety", label: "Safety" },
]

export default function Nav() {
  const router = useRouter()
  const supabase = useMemo(() => createBrowserSupabaseClient(), [])
  const [user, setUser] = useState<{ email: string | null } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const { data } = await supabase.auth.getSession()
      if (mounted)
        setUser(
          data.session?.user
            ? { email: data.session.user.email ?? null }
            : null,
        )
      if (mounted) setLoading(false)
    })()
    return () => {
      mounted = false
    }
  }, [supabase])

  useEffect(() => {
    let mounted = true
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (mounted)
          setUser(
            session?.user
              ? { email: session.user.email ?? null }
              : null,
          )
        if (mounted) setLoading(false)
        if (event === "SIGNED_OUT") {
          router.push("/login")
        }
      },
    )
    return () => {
      mounted = false
      authListener.subscription.unsubscribe()
    }
  }, [supabase, router])

  if (loading) {
    return <nav className="sticky top-0 z-20 border-b border-input bg-background/95 backdrop-blur-backdrop" />
  }

  return (
    <nav className="sticky top-0 z-20 border-b border-input bg-background/95 backdrop-blur-backdrop">
      <div className="flex items-center justify-between px-6 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <span className="text-lg">🪂</span>
          Zero-Cost Crypto Tracker
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <span className="text-sm text-muted-foreground truncate max-w-[160px]">
                {user.email}
              </span>{" "}
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await supabase.auth.signOut()
                  router.push("/login")
                }}
              >
                Sign out
              </Button>
            </>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 text-sm rounded-medium font-medium bg-primary text-primary-foreground"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
      <div className="px-6">
        <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap px-3 py-2 text-sm rounded-medium font-medium transition-colors text-muted-foreground hover:bg-accent"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
