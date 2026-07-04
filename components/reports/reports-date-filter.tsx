"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function ReportsDateFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [from, setFrom] = useState(searchParams.get("from") ?? "")
  const [to, setTo] = useState(searchParams.get("to") ?? "")

  function apply() {
    const params = new URLSearchParams()
    if (from) params.set("from", from)
    if (to) params.set("to", to)
    router.push(`/reports?${params.toString()}`)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-40" />
      <span className="text-sm text-muted-foreground">to</span>
      <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-40" />
      <Button size="sm" onClick={apply}>
        Apply
      </Button>
    </div>
  )
}
