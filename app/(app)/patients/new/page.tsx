import { PatientForm } from "@/components/patients/patient-form"

export default function NewPatientPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add Patient</h1>
        <p className="text-sm text-muted-foreground">Create a new patient record</p>
      </div>
      <PatientForm />
    </div>
  )
}
