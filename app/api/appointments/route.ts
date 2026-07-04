import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Appointment } from "@/models/Appointment"
import { appointmentSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  await connectToDatabase()

  const { searchParams } = new URL(request.url)
  const date = searchParams.get("date")
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  const status = searchParams.get("status")

  const filter: Record<string, unknown> = {}

  if (date) {
    const start = new Date(date)
    start.setHours(0, 0, 0, 0)
    const end = new Date(date)
    end.setHours(23, 59, 59, 999)
    filter.appointmentDate = { $gte: start, $lte: end }
  } else if (from || to) {
    const range: Record<string, Date> = {}
    if (from) range.$gte = new Date(from)
    if (to) range.$lte = new Date(to)
    filter.appointmentDate = range
  }

  if (status) {
    filter.status = status
  }

  const appointments = await Appointment.find(filter)
    .populate("patient", "patientId name phone")
    .sort({ appointmentDate: 1, appointmentTime: 1 })
    .lean()

  return apiSuccess({ appointments })
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const parsed = appointmentSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid appointment data", 400)
  }

  await connectToDatabase()

  const { recurringDays, ...data } = parsed.data
  const appointment = await Appointment.create({
    ...data,
    patient: data.patient,
    appointmentDate: new Date(data.appointmentDate),
  })

  let nextAppointment = null
  if (recurringDays && recurringDays > 0) {
    const nextDate = new Date(data.appointmentDate)
    nextDate.setDate(nextDate.getDate() + recurringDays)
    nextAppointment = await Appointment.create({
      patient: data.patient,
      appointmentDate: nextDate,
      appointmentTime: data.appointmentTime,
      purpose: "Follow Up",
      status: "Scheduled",
      consultationFee: data.consultationFee,
      paymentStatus: "Pending",
      remarks: `Auto-scheduled follow-up (${recurringDays} days after ${data.appointmentDate})`,
    })
  }

  return apiSuccess({ appointment, nextAppointment }, 201)
}
