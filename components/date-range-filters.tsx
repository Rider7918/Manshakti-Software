"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const PRESETS = [
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "all", label: "All Time" },
]

export function DateRangeFilters({
  basePath,
  exportPath,
}: {
  basePath: string
  exportPath?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeRange = searchParams.get("range") ?? "month"
  const [from, setFrom] = useState(searchParams.get("from") ?? "")
  const [to, setTo] = useState(searchParams.get("to") ?? "")

  function applyCustomRange() {
    const params = new URLSearchParams()
    params.set("range", "custom")
    if (from) params.set("from", from)
    if (to) params.set("to", to)
    router.push(`${basePath}?${params.toString()}`)
  }

  const exportParams = new URLSearchParams()
  if (searchParams.get("from")) exportParams.set("from", searchParams.get("from")!)
  if (searchParams.get("to")) exportParams.set("to", searchParams.get("to")!)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset.value}
            asChild
            size="sm"
            variant={activeRange === preset.value ? "default" : "outline"}
          >
            <Link href={`${basePath}?range=${preset.value}`}>{preset.label}</Link>
          </Button>
        ))}
        <div className="flex items-center gap-1">
          <Input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="h-9 w-36"
          />
          <span className="text-sm text-muted-foreground">to</span>
          <Input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="h-9 w-36"
          />
          <Button
            size="sm"
            variant={activeRange === "custom" ? "default" : "outline"}
            onClick={applyCustomRange}
            className={cn(!from && !to && "opacity-70")}
          >
            Apply
          </Button>
        </div>
      </div>
      {exportPath && (
        <Button asChild variant="outline" size="sm">
          <a href={`${exportPath}?${exportParams.toString()}`}>
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        </Button>
      )}
    </div>
  )
}
