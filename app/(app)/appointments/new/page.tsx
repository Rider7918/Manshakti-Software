import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { AppointmentForm } from "@/components/appointments/appointment-form"
import type { Patient as PatientType } from "@/types"

export const dynamic = "force-dynamic"

export default async function NewAppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ patientId?: string }>
}) {
  const { patientId } = await searchParams
  let initialPatient: PatientType | undefined

  if (patientId) {
    await connectToDatabase()
    const raw = await Patient.findById(patientId).lean()
    if (raw) {
      initialPatient = JSON.parse(JSON.stringify(raw))
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New Appointment</h1>
        <p className="text-sm text-muted-foreground">Schedule an appointment for a patient</p>
      </div>
      <AppointmentForm initialPatient={initialPatient} />
    </div>
  )
}
