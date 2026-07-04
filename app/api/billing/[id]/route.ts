import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Bill } from "@/models/Bill"
import { billSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"

type RouteContext = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const body = await request.json().catch(() => null)
  const parsed = billSchema.partial().safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid billing data", 400)
  }

  await connectToDatabase()

  const existing = await Bill.findById(id)
  if (!existing) {
    return apiError("Bill not found", 404)
  }

  const merged = {
    consultationFee: parsed.data.consultationFee ?? existing.consultationFee,
    medicineCharge: parsed.data.medicineCharge ?? existing.medicineCharge,
    otherCharge: parsed.data.otherCharge ?? existing.otherCharge,
    discount: parsed.data.discount ?? existing.discount,
    paymentMode: parsed.data.paymentMode ?? existing.paymentMode,
    paymentStatus: parsed.data.paymentStatus ?? existing.paymentStatus,
  }

  const total = Math.max(
    0,
    merged.consultationFee + merged.medicineCharge + merged.otherCharge - merged.discount
  )

  const bill = await Bill.findByIdAndUpdate(
    id,
    {
      ...merged,
      total,
      paidDate: merged.paymentStatus === "Paid" ? existing.paidDate ?? new Date() : null,
    },
    { returnDocument: "after", runValidators: true }
  ).lean()

  return apiSuccess(bill)
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  await connectToDatabase()

  const bill = await Bill.findByIdAndDelete(id).lean()
  if (!bill) {
    return apiError("Bill not found", 404)
  }

  return apiSuccess({ deleted: true })
}
