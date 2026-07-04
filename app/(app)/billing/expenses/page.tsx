import Link from "next/link"
import { Plus } from "lucide-react"
import { listExpenses } from "@/lib/expenses"
import { getDateRangePreset } from "@/lib/billing"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DateRangeFilters } from "@/components/date-range-filters"
import { BillingSubNav } from "@/components/billing/billing-sub-nav"
import { ExpenseRowActions } from "@/components/expenses/expense-row-actions"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Expense } from "@/types"

export const dynamic = "force-dynamic"

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string; page?: string }>
}) {
  const params = await searchParams
  const preset = getDateRangePreset(params.range === "custom" ? undefined : params.range ?? "month")
  const from = params.range === "custom" && params.from ? new Date(params.from) : preset.from
  const to = params.range === "custom" && params.to ? new Date(params.to) : preset.to

  const raw = await listExpenses({ from, to, page: Number(params.page ?? 1) })
  const { expenses, totalAmount } = JSON.parse(JSON.stringify(raw)) as {
    expenses: Expense[]
    totalAmount: number
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
          <p className="text-sm text-muted-foreground">
            Total for selected period:{" "}
            <span className="font-semibold text-foreground">{formatCurrency(totalAmount)}</span>
          </p>
        </div>
        <Button asChild>
          <Link href="/billing/expenses/new">
            <Plus className="h-4 w-4" />
            Add Expense
          </Link>
        </Button>
      </div>

      <BillingSubNav />

      <DateRangeFilters basePath="/billing/expenses" />

      <Card>
        <CardContent className="pt-6">
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                      No expenses recorded for this period.
                    </TableCell>
                  </TableRow>
                ) : (
                  expenses.map((expense) => (
                    <TableRow key={expense._id}>
                      <TableCell>{formatDate(expense.date)}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{expense.category}</Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-muted-foreground">
                        {expense.description || "—"}
                      </TableCell>
                      <TableCell className="font-medium">{formatCurrency(expense.amount)}</TableCell>
                      <TableCell className="text-right">
                        <ExpenseRowActions expenseId={expense._id} amount={expense.amount} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 md:hidden">
            {expenses.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No expenses recorded for this period.
              </p>
            ) : (
              expenses.map((expense) => (
                <div key={expense._id} className="flex flex-col gap-2 rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{expense.category}</Badge>
                    <span className="text-sm font-semibold">{formatCurrency(expense.amount)}</span>
                  </div>
                  {expense.description && (
                    <span className="text-sm text-muted-foreground">{expense.description}</span>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{formatDate(expense.date)}</span>
                    <ExpenseRowActions expenseId={expense._id} amount={expense.amount} />
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
