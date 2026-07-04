import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { Appointment } from "@/models/Appointment"
import { Bill } from "@/models/Bill"

export async function getPatientProfile(id: string) {
  await connectToDatabase()

  const patient = await Patient.findById(id).lean()
  if (!patient) return null

  const [appointments, bills] = await Promise.all([
    Appointment.find({ patient: id }).sort({ appointmentDate: -1 }).lean(),
    Bill.find({ patient: id }).sort({ createdAt: -1 }).lean(),
  ])

  return { patient, appointments, bills }
}
