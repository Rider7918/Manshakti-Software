"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/status-badge"
import { apiFetch } from "@/lib/api-client"
import { formatTime } from "@/lib/format"
import type { Appointment } from "@/types"

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

export function AppointmentCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    apiFetch<{ appointments: Appointment[] }>(
      `/api/appointments?date=${toDateKey(selectedDate)}`
    )
      .then((data) => {
        if (!cancelled) setAppointments(data.appointments)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedDate])

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[auto_1fr]">
      <Card className="w-fit">
        <CardContent className="pt-6">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            className="rounded-md"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedDate.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : appointments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No appointments on this day.</p>
          ) : (
            appointments.map((appt) => {
              const patient = typeof appt.patient === "string" ? null : appt.patient
              return (
                <Link
                  key={appt._id}
                  href={patient ? `/patients/${patient._id}` : "#"}
                  className="flex items-center justify-between rounded-md border px-3 py-2 hover:bg-muted"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      {formatTime(appt.appointmentTime)} · {patient?.name ?? "Unknown"}
                    </span>
                    <span className="text-xs text-muted-foreground">{appt.purpose}</span>
                  </div>
                  <StatusBadge status={appt.status} />
                </Link>
              )
            })
          )}
        </CardContent>
      </Card>
    </div>
  )
}
