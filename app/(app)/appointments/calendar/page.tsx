import { AppointmentCalendar } from "@/components/appointments/appointment-calendar"

export default function AppointmentCalendarPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Appointment Calendar</h1>
        <p className="text-sm text-muted-foreground">Click a day to view its appointments</p>
      </div>
      <AppointmentCalendar />
    </div>
  )
}
