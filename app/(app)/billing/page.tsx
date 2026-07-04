import Link from "next/link"
import { Plus } from "lucide-react"
import { listBills, getDateRangePreset } from "@/lib/billing"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { StatusBadge } from "@/components/status-badge"
import { DateRangeFilters } from "@/components/date-range-filters"
import { BillingSubNav } from "@/components/billing/billing-sub-nav"
import { BillRowActions } from "@/components/billing/bill-row-actions"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Bill } from "@/types"

export const dynamic = "force-dynamic"

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string; page?: string }>
}) {
  const params = await searchParams
  const preset = getDateRangePreset(params.range === "custom" ? undefined : params.range ?? "month")
  const from = params.range === "custom" && params.from ? new Date(params.from) : preset.from
  const to = params.range === "custom" && params.to ? new Date(params.to) : preset.to

  const raw = await listBills({ from, to, page: Number(params.page ?? 1) })
  const { bills, totalRevenue } = JSON.parse(JSON.stringify(raw)) as {
    bills: Bill[]
    totalRevenue: number
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
          <p className="text-sm text-muted-foreground">
            Revenue for selected period: <span className="font-semibold text-foreground">{formatCurrency(totalRevenue)}</span>
          </p>
        </div>
        <Button asChild>
          <Link href="/billing/new">
            <Plus className="h-4 w-4" />
            Payment Entry
          </Link>
        </Button>
      </div>

      <BillingSubNav />

      <DateRangeFilters basePath="/billing" exportPath="/api/billing/export" />

      <Card>
        <CardContent className="pt-6">
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No billing records for this period.
                    </TableCell>
                  </TableRow>
                ) : (
                  bills.map((bill) => {
                    const patient = typeof bill.patient === "string" ? null : bill.patient
                    return (
                      <TableRow key={bill._id}>
                        <TableCell>{formatDate(bill.createdAt)}</TableCell>
                        <TableCell>
                          {patient ? (
                            <Link href={`/patients/${patient._id}`} className="hover:underline">
                              {patient.name} ({patient.patientId})
                            </Link>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{formatCurrency(bill.total)}</TableCell>
                        <TableCell>{bill.paymentMode}</TableCell>
                        <TableCell>
                          <StatusBadge status={bill.paymentStatus} />
                        </TableCell>
                        <TableCell className="text-right">
                          <BillRowActions billId={bill._id} total={bill.total} />
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {bills.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No billing records for this period.
              </p>
            ) : (
              bills.map((bill) => {
                const patient = typeof bill.patient === "string" ? null : bill.patient
                return (
                  <div key={bill._id} className="flex flex-col gap-2 rounded-md border p-4">
                    <div className="flex items-center justify-between">
                      <Link
                        href={patient ? `/patients/${patient._id}` : "#"}
                        className="font-medium hover:underline"
                      >
                        {patient?.name ?? "—"}
                      </Link>
                      <StatusBadge status={bill.paymentStatus} />
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(bill.createdAt)} · {bill.paymentMode}
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{formatCurrency(bill.total)}</span>
                      <BillRowActions billId={bill._id} total={bill.total} />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
