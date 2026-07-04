import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { getSettings } from "@/models/Settings"
import { BillForm } from "@/components/billing/bill-form"
import type { Patient as PatientType } from "@/types"

export const dynamic = "force-dynamic"

export default async function NewBillPage({
  searchParams,
}: {
  searchParams: Promise<{ patientId?: string; appointmentId?: string }>
}) {
  const { patientId, appointmentId } = await searchParams

  await connectToDatabase()
  const [patientRaw, settings] = await Promise.all([
    patientId ? Patient.findById(patientId).lean() : null,
    getSettings(),
  ])

  const initialPatient = patientRaw
    ? (JSON.parse(JSON.stringify(patientRaw)) as PatientType)
    : undefined

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Payment Entry</h1>
        <p className="text-sm text-muted-foreground">Record a payment for a patient visit</p>
      </div>
      <BillForm
        initialPatient={initialPatient}
        appointmentId={appointmentId}
        defaultConsultationFee={settings.defaultConsultationFee}
      />
    </div>
  )
}
