import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Expense } from "@/models/Expense"
import { expenseSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"
import { listExpenses } from "@/lib/expenses"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const from = searchParams.get("from") ? new Date(searchParams.get("from")!) : undefined
  const to = searchParams.get("to") ? new Date(searchParams.get("to")!) : undefined

  const result = await listExpenses({
    from,
    to,
    page: Number(searchParams.get("page") ?? 1),
    limit: Number(searchParams.get("limit") ?? 20),
  })

  return apiSuccess(result)
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const parsed = expenseSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid expense data", 400)
  }

  await connectToDatabase()

  const expense = await Expense.create({
    ...parsed.data,
    date: new Date(parsed.data.date),
  })

  return apiSuccess(expense, 201)
}
