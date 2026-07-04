import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Appointment } from "@/models/Appointment"
import { appointmentSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"

type RouteContext = { params: Promise<{ id: string }> }

const updateSchema = appointmentSchema.partial()

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const body = await request.json().catch(() => null)
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid appointment data", 400)
  }

  await connectToDatabase()

  const { recurringDays: _recurringDays, appointmentDate, ...rest } = parsed.data
  const update: Record<string, unknown> = { ...rest }
  if (appointmentDate) {
    update.appointmentDate = new Date(appointmentDate)
  }

  const appointment = await Appointment.findByIdAndUpdate(id, update, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate("patient", "patientId name phone")
    .lean()

  if (!appointment) {
    return apiError("Appointment not found", 404)
  }

  return apiSuccess(appointment)
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  await connectToDatabase()

  const appointment = await Appointment.findByIdAndDelete(id).lean()
  if (!appointment) {
    return apiError("Appointment not found", 404)
  }

  return apiSuccess({ deleted: true })
}
