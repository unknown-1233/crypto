"use client"

import { useState } from "react"
import { createBrowserSupabaseClient } from "@/lib/supabase/browser"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter()
  const redirectTo = "/dashboard"
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)

  const supabase = createBrowserSupabaseClient()

  const handleRequestMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setSent(true)
  }

  return (
    <div className="space-y-6">
      {!sent ? (
        <div>
          <h1 className="text-2xl font-bold">Sign in</h1>
          <p className="text-muted-foreground">
            Receive a magic link by email. No password stored.
          </p>
          {error && (
            <div className="mb-4 p-3 rounded border border-destructive bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}
          <Card className="p-6">
            <form onSubmit={handleRequestMagicLink} className="space-y-4">
              <Input
                label="Email address"
                type="email"
                value={email}
                onValueChange={(v) => setEmail(v)}
                required
              />
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Sending…" : "Send magic link"}
              </Button>
            </form>
          </Card>
        </div>
      ) : (
        <div className="text-center">
          <h1 className="text-2xl font-bold">Check your email</h1>
          <p className="text-muted-foreground mb-6">
            A magic link has been sent to <strong>{email}</strong>. Open it to
            sign in.
          </p>
          <Button onClick={() => router.push(redirectTo)}>Continue to dashboard</Button>{" "}
          <Button variant="outline" onClick={() => setSent(false)}>
            Send another
          </Button>
        </div>
      )}
    </div>
  )
}
