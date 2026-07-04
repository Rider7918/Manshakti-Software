import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Expense } from "@/models/Expense"
import { expenseSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  await connectToDatabase()

  const expense = await Expense.findById(id).lean()
  if (!expense) {
    return apiError("Expense not found", 404)
  }

  return apiSuccess(expense)
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const body = await request.json().catch(() => null)
  const parsed = expenseSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid expense data", 400)
  }

  await connectToDatabase()

  const expense = await Expense.findByIdAndUpdate(
    id,
    { ...parsed.data, date: new Date(parsed.data.date) },
    { returnDocument: "after", runValidators: true }
  ).lean()

  if (!expense) {
    return apiError("Expense not found", 404)
  }

  return apiSuccess(expense)
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  await connectToDatabase()

  const expense = await Expense.findByIdAndDelete(id).lean()
  if (!expense) {
    return apiError("Expense not found", 404)
  }

  return apiSuccess({ deleted: true })
}
