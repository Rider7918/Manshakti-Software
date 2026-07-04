import Link from "next/link"
import { CalendarDays, Plus } from "lucide-react"
import { getAppointmentsByDate } from "@/lib/appointments"
import { Button } from "@/components/ui/button"
import { TodaysAppointments } from "@/components/appointments/todays-appointments"
import type { Appointment } from "@/types"

export const dynamic = "force-dynamic"

export default async function AppointmentsPage() {
  const raw = await getAppointmentsByDate(new Date())
  const appointments = JSON.parse(JSON.stringify(raw)) as Appointment[]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today&apos;s Appointments</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/appointments/calendar">
              <CalendarDays className="h-4 w-4" />
              Calendar
            </Link>
          </Button>
          <Button asChild>
            <Link href="/appointments/new">
              <Plus className="h-4 w-4" />
              New Appointment
            </Link>
          </Button>
        </div>
      </div>

      <TodaysAppointments appointments={appointments} />
    </div>
  )
}
