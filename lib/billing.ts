import { connectToDatabase } from "@/lib/mongodb"
import { Bill } from "@/models/Bill"

export interface ListBillsOptions {
  from?: Date
  to?: Date
  page?: number
  limit?: number
}

export async function listBills(options: ListBillsOptions = {}) {
  await connectToDatabase()

  const page = Math.max(1, options.page ?? 1)
  const limit = Math.min(100, Math.max(1, options.limit ?? 20))

  const filter: Record<string, unknown> = {}
  if (options.from || options.to) {
    const range: Record<string, Date> = {}
    if (options.from) range.$gte = options.from
    if (options.to) range.$lte = options.to
    filter.createdAt = range
  }

  const [bills, total, revenueResult] = await Promise.all([
    Bill.find(filter)
      .populate("patient", "patientId name phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Bill.countDocuments(filter),
    Bill.aggregate([
      { $match: filter },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
  ])

  return {
    bills,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    totalRevenue: revenueResult[0]?.total ?? 0,
  }
}

export function getDateRangePreset(preset: string | undefined) {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)

  switch (preset) {
    case "today":
      return { from: todayStart, to: todayEnd }
    case "week": {
      const dayOfWeek = now.getDay()
      const weekStart = new Date(todayStart)
      weekStart.setDate(weekStart.getDate() - dayOfWeek)
      return { from: weekStart, to: todayEnd }
    }
    case "month":
      return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: todayEnd }
    default:
      return { from: undefined, to: undefined }
  }
}
