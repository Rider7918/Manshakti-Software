"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useDebouncedCallback } from "use-debounce"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { apiFetch } from "@/lib/api-client"
import type { Patient } from "@/types"
import { cn } from "@/lib/utils"

export function GlobalSearch() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Patient[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const search = useDebouncedCallback(async (value: string) => {
    if (!value.trim()) {
      setResults([])
      setLoading(false)
      return
    }
    try {
      const data = await apiFetch<{ patients: Patient[] }>(
        `/api/patients/search?q=${encodeURIComponent(value)}`
      )
      setResults(data.patients)
    } finally {
      setLoading(false)
    }
  }, 300)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  function handleChange(value: string) {
    setQuery(value)
    setOpen(true)
    setLoading(true)
    search(value)
  }

  function goToPatient(id: string) {
    setOpen(false)
    setQuery("")
    setResults([])
    router.push(`/patients/${id}`)
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        onFocus={() => setOpen(true)}
        placeholder="Search patients by name, ID, or phone..."
        className="pl-9"
      />
      {open && query.trim() && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md">
          {loading ? (
            <div className="p-3 text-sm text-muted-foreground">Searching...</div>
          ) : results.length === 0 ? (
            <div className="p-3 text-sm text-muted-foreground">No patients found</div>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1">
              {results.map((patient) => (
                <li key={patient._id}>
                  <button
                    onClick={() => goToPatient(patient._id)}
                    className={cn(
                      "flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left text-sm hover:bg-muted"
                    )}
                  >
                    <span className="font-medium">
                      {patient.name}{" "}
                      <span className="text-muted-foreground">({patient.patientId})</span>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {patient.gender}, {patient.age} yrs · {patient.phone}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
