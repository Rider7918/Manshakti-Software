import Link from "next/link"
import { getReportsData } from "@/lib/reports"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ReportsDateFilter } from "@/components/reports/reports-date-filter"
import { StatusBadge } from "@/components/status-badge"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Bill } from "@/types"

export const dynamic = "force-dynamic"

interface MostFrequentPatient {
  _id: string
  visits: number
  patient: { patientId: string; name: string; phone: string }
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>
}) {
  const params = await searchParams
  const from = params.from ? new Date(params.from) : undefined
  const to = params.to ? new Date(params.to) : undefined

  const raw = await getReportsData(from, to)
  const data = JSON.parse(JSON.stringify(raw)) as {
    range: { from: string; to: string }
    patientCount: number
    monthlyRevenue: number
    appointmentCount: number
    mostFrequentPatients: MostFrequentPatient[]
    pendingPayments: Bill[]
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">
          {formatDate(data.range.from)} — {formatDate(data.range.to)}
        </p>
      </div>

      <ReportsDateFilter />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">New Patients</p>
            <p className="text-2xl font-semibold">{data.patientCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Revenue</p>
            <p className="text-2xl font-semibold">{formatCurrency(data.monthlyRevenue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Appointments</p>
            <p className="text-2xl font-semibold">{data.appointmentCount}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Most Frequent Patients</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {data.mostFrequentPatients.length === 0 ? (
              <p className="text-sm text-muted-foreground">No visits in this period.</p>
            ) : (
              data.mostFrequentPatients.map((item) => (
                <Link
                  key={item._id}
                  href={`/patients/${item._id}`}
                  className="flex items-center justify-between rounded-md border px-3 py-2 hover:bg-muted"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{item.patient.name}</span>
                    <span className="text-xs text-muted-foreground">{item.patient.patientId}</span>
                  </div>
                  <span className="text-sm font-semibold">{item.visits} visits</span>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending Payments</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {data.pendingPayments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No pending payments.</p>
            ) : (
              data.pendingPayments.map((bill) => {
                const patient = typeof bill.patient === "string" ? null : bill.patient
                return (
                  <div key={bill._id} className="flex items-center justify-between rounded-md border px-3 py-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{patient?.name ?? "—"}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(bill.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{formatCurrency(bill.total)}</span>
                      <StatusBadge status={bill.paymentStatus} />
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
