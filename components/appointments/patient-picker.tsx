"use client"

import { useEffect, useRef, useState } from "react"
import { useDebouncedCallback } from "use-debounce"
import { Check, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { apiFetch } from "@/lib/api-client"
import type { Patient, PatientRef } from "@/types"
import { cn } from "@/lib/utils"

export function PatientPicker({
  value,
  onChange,
  initialPatient,
}: {
  value: string
  onChange: (id: string) => void
  initialPatient?: PatientRef | Patient
}) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Patient[]>([])
  const [open, setOpen] = useState(false)
  const [selectedLabel, setSelectedLabel] = useState(
    initialPatient ? `${initialPatient.name} (${initialPatient.patientId})` : ""
  )
  const containerRef = useRef<HTMLDivElement>(null)

  const search = useDebouncedCallback(async (value: string) => {
    if (!value.trim()) {
      setResults([])
      return
    }
    const data = await apiFetch<{ patients: Patient[] }>(
      `/api/patients/search?q=${encodeURIComponent(value)}`
    )
    setResults(data.patients)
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
    search(value)
  }

  function selectPatient(patient: Patient) {
    onChange(patient._id)
    setSelectedLabel(`${patient.name} (${patient.patientId})`)
    setQuery("")
    setResults([])
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={open ? query : selectedLabel}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => {
            setOpen(true)
            setQuery("")
          }}
          placeholder="Search patient by name, ID, or phone..."
          className="pl-9"
        />
        {value && !open && (
          <Check className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-600" />
        )}
      </div>
      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md">
          {results.length === 0 ? (
            <div className="p-3 text-sm text-muted-foreground">
              {query.trim() ? "No patients found" : "Type to search patients"}
            </div>
          ) : (
            <ul className="max-h-60 overflow-y-auto py-1">
              {results.map((patient) => (
                <li key={patient._id}>
                  <button
                    type="button"
                    onClick={() => selectPatient(patient)}
                    className={cn(
                      "flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left text-sm hover:bg-muted"
                    )}
                  >
                    <span className="font-medium">
                      {patient.name} <span className="text-muted-foreground">({patient.patientId})</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{patient.phone}</span>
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
