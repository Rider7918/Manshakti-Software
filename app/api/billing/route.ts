import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Bill } from "@/models/Bill"
import { Appointment } from "@/models/Appointment"
import { billSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"

function computeTotal(data: {
  consultationFee: number
  medicineCharge: number
  otherCharge: number
  discount: number
}) {
  return Math.max(
    0,
    data.consultationFee + data.medicineCharge + data.otherCharge - data.discount
  )
}

export async function GET(request: NextRequest) {
  await connectToDatabase()

  const { searchParams } = new URL(request.url)
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  const page = Math.max(1, Number(searchParams.get("page") ?? 1))
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 20)))

  const filter: Record<string, unknown> = {}
  if (from || to) {
    const range: Record<string, Date> = {}
    if (from) range.$gte = new Date(from)
    if (to) range.$lte = new Date(to)
    filter.createdAt = range
  }

  const [bills, total] = await Promise.all([
    Bill.find(filter)
      .populate("patient", "patientId name phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Bill.countDocuments(filter),
  ])

  return apiSuccess({
    bills,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  })
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const parsed = billSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid billing data", 400)
  }

  await connectToDatabase()

  const total = computeTotal(parsed.data)
  const bill = await Bill.create({
    ...parsed.data,
    appointment: parsed.data.appointment || undefined,
    total,
    paidDate: parsed.data.paymentStatus === "Paid" ? new Date() : undefined,
  })

  if (parsed.data.appointment) {
    await Appointment.findByIdAndUpdate(parsed.data.appointment, {
      paymentStatus: parsed.data.paymentStatus,
    })
  }

  return apiSuccess(bill, 201)
}
