import Link from "next/link"
import { CalendarClock, IndianRupee, TrendingDown, UserPlus, Users } from "lucide-react"
import { getDashboardData } from "@/lib/dashboard"
import { StatCard } from "@/components/dashboard/stat-card"
import { RevenueChart } from "@/components/dashboard/revenue-chart"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/status-badge"
import { formatCurrency, formatDate, formatTime } from "@/lib/format"
import type { Appointment, Patient } from "@/types"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const raw = await getDashboardData()
  const data = JSON.parse(JSON.stringify(raw)) as {
    cards: {
      todaysAppointmentsCount: number
      patientsAddedThisMonth: number
      monthlyRevenue: number
      monthlyExpenses: number
      totalPatients: number
    }
    todaysAppointments: Appointment[]
    revenueChart: { month: string; total: number }[]
    recentPatients: Patient[]
    upcomingAppointments: Appointment[]
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your clinic today</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Today's Appointments"
          value={String(data.cards.todaysAppointmentsCount)}
          icon={CalendarClock}
        />
        <StatCard
          label="Patients Added This Month"
          value={String(data.cards.patientsAddedThisMonth)}
          icon={UserPlus}
        />
        <StatCard
          label="Monthly Revenue"
          value={formatCurrency(data.cards.monthlyRevenue)}
          icon={IndianRupee}
        />
        <StatCard
          label="Monthly Additional Expense"
          value={formatCurrency(data.cards.monthlyExpenses)}
          icon={TrendingDown}
        />
        <StatCard label="Total Patients" value={String(data.cards.totalPatients)} icon={Users} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart data={data.revenueChart} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s Appointments</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {data.todaysAppointments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No appointments scheduled today.</p>
            ) : (
              data.todaysAppointments.map((appt) => {
                const patient = typeof appt.patient === "string" ? null : appt.patient
                return (
                  <Link
                    key={appt._id}
                    href={patient ? `/patients/${patient._id}` : "#"}
                    className="flex items-center justify-between rounded-md border px-3 py-2 hover:bg-muted"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{patient?.name ?? "Unknown"}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatTime(appt.appointmentTime)} · {appt.purpose}
                      </span>
                    </div>
                    <StatusBadge status={appt.status} />
                  </Link>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Patients</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {data.recentPatients.length === 0 ? (
              <p className="text-sm text-muted-foreground">No patients added yet.</p>
            ) : (
              data.recentPatients.map((patient) => (
                <Link
                  key={patient._id}
                  href={`/patients/${patient._id}`}
                  className="flex items-center justify-between rounded-md border px-3 py-2 hover:bg-muted"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{patient.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {patient.patientId} · {patient.gender}, {patient.age} yrs
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(patient.createdAt)}
                  </span>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {data.upcomingAppointments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming appointments.</p>
            ) : (
              data.upcomingAppointments.map((appt) => {
                const patient = typeof appt.patient === "string" ? null : appt.patient
                return (
                  <Link
                    key={appt._id}
                    href={patient ? `/patients/${patient._id}` : "#"}
                    className="flex items-center justify-between rounded-md border px-3 py-2 hover:bg-muted"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{patient?.name ?? "Unknown"}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(appt.appointmentDate)} · {formatTime(appt.appointmentTime)}
                      </span>
                    </div>
                    <StatusBadge status={appt.status} />
                  </Link>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
