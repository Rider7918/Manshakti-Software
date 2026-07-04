import { notFound } from "next/navigation"
import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { PatientForm } from "@/components/patients/patient-form"
import type { Patient as PatientType } from "@/types"

export const dynamic = "force-dynamic"

export default async function EditPatientPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  await connectToDatabase()
  const raw = await Patient.findById(id).lean()
  if (!raw) {
    notFound()
  }
  const patient = JSON.parse(JSON.stringify(raw)) as PatientType

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Patient</h1>
        <p className="text-sm text-muted-foreground">{patient.name} · {patient.patientId}</p>
      </div>
      <PatientForm patient={patient} />
    </div>
  )
}
