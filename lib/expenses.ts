import { connectToDatabase } from "@/lib/mongodb"
import { Expense } from "@/models/Expense"

export interface ListExpensesOptions {
  from?: Date
  to?: Date
  page?: number
  limit?: number
}

export async function listExpenses(options: ListExpensesOptions = {}) {
  await connectToDatabase()

  const page = Math.max(1, options.page ?? 1)
  const limit = Math.min(100, Math.max(1, options.limit ?? 20))

  const filter: Record<string, unknown> = {}
  if (options.from || options.to) {
    const range: Record<string, Date> = {}
    if (options.from) range.$gte = options.from
    if (options.to) range.$lte = options.to
    filter.date = range
  }

  const [expenses, total, totalResult] = await Promise.all([
    Expense.find(filter)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Expense.countDocuments(filter),
    Expense.aggregate([{ $match: filter }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
  ])

  return {
    expenses,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    totalAmount: totalResult[0]?.total ?? 0,
  }
}

export async function getMonthlyExpenseTotal(reference: Date = new Date()) {
  await connectToDatabase()

  const monthStart = new Date(reference.getFullYear(), reference.getMonth(), 1)
  const monthEnd = new Date(reference.getFullYear(), reference.getMonth() + 1, 0, 23, 59, 59, 999)

  const result = await Expense.aggregate([
    { $match: { date: { $gte: monthStart, $lte: monthEnd } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ])

  return result[0]?.total ?? 0
}
