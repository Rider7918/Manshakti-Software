"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Check, X } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { apiFetch } from "@/lib/api-client"
import { formatTime } from "@/lib/format"
import type { Appointment } from "@/types"

export function TodaysAppointments({ appointments }: { appointments: Appointment[] }) {
  const router = useRouter()
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  async function updateStatus(id: string, status: "Completed" | "Cancelled") {
    setUpdatingId(id)
    try {
      await apiFetch(`/api/appointments/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      })
      toast.success(`Appointment marked as ${status}`)
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update appointment")
    } finally {
      setUpdatingId(null)
    }
  }

  if (appointments.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No appointments scheduled for today.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {appointments.map((appt) => {
        const patient = typeof appt.patient === "string" ? null : appt.patient
        const isUpdating = updatingId === appt._id
        return (
          <Card key={appt._id}>
            <CardContent className="flex flex-col gap-3 py-2 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href={patient ? `/patients/${patient._id}` : "#"}
                className="flex flex-col gap-0.5"
              >
                <span className="text-base font-semibold">{formatTime(appt.appointmentTime)}</span>
                <span className="text-sm font-medium">{patient?.name ?? "Unknown patient"}</span>
                <span className="text-xs text-muted-foreground">
                  {appt.purpose} · {patient?.phone}
                </span>
              </Link>
              <div className="flex items-center gap-2">
                <StatusBadge status={appt.status} />
                {appt.status === "Scheduled" && (
                  <>
                    <Button
                      size="sm"
                      className="gap-1"
                      disabled={isUpdating}
                      onClick={() => updateStatus(appt._id, "Completed")}
                    >
                      <Check className="h-4 w-4" />
                      Complete
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1"
                      disabled={isUpdating}
                      onClick={() => updateStatus(appt._id, "Cancelled")}
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </>
                )}
                {appt.status === "Completed" && (
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/billing/new?appointmentId=${appt._id}&patientId=${patient?._id}`}>
                      Add Bill
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
