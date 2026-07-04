import { notFound } from "next/navigation"
import { connectToDatabase } from "@/lib/mongodb"
import { Expense } from "@/models/Expense"
import { ExpenseForm } from "@/components/expenses/expense-form"
import type { Expense as ExpenseType } from "@/types"

export const dynamic = "force-dynamic"

export default async function EditExpensePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  await connectToDatabase()
  const raw = await Expense.findById(id).lean()
  if (!raw) {
    notFound()
  }
  const expense = JSON.parse(JSON.stringify(raw)) as ExpenseType

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Expense</h1>
        <p className="text-sm text-muted-foreground">Update this expense entry</p>
      </div>
      <ExpenseForm expense={expense} />
    </div>
  )
}
