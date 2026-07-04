import { connectToDatabase } from "@/lib/mongodb"
import { Appointment } from "@/models/Appointment"

function startOfDay(date: Date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function endOfDay(date: Date) {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d
}

export async function getAppointmentsByDate(date: Date) {
  await connectToDatabase()
  return Appointment.find({
    appointmentDate: { $gte: startOfDay(date), $lte: endOfDay(date) },
  })
    .populate("patient", "patientId name phone")
    .sort({ appointmentTime: 1 })
    .lean()
}

export async function getAppointmentsInRange(from: Date, to: Date) {
  await connectToDatabase()
  return Appointment.find({
    appointmentDate: { $gte: startOfDay(from), $lte: endOfDay(to) },
  })
    .populate("patient", "patientId name phone")
    .sort({ appointmentDate: 1, appointmentTime: 1 })
    .lean()
}
