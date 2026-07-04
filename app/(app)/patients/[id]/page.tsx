import Link from "next/link"
import { notFound } from "next/navigation"
import { Pencil, Phone, Plus } from "lucide-react"
import { getPatientProfile } from "@/lib/patient-profile"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StatusBadge } from "@/components/status-badge"
import { formatCurrency, formatDate, formatTime } from "@/lib/format"
import type { Appointment, Bill, Patient } from "@/types"

export const dynamic = "force-dynamic"

export default async function PatientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const raw = await getPatientProfile(id)
  if (!raw) {
    notFound()
  }

  const { patient, appointments, bills } = JSON.parse(JSON.stringify(raw)) as {
    patient: Patient
    appointments: Appointment[]
    bills: Bill[]
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{patient.name}</h1>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {patient.patientId}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {patient.gender} · Age {patient.age} · First visit {formatDate(patient.firstVisitDate)}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Phone className="h-3.5 w-3.5" />
              {patient.phone}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href={`/appointments/new?patientId=${patient._id}`}>
                <Plus className="h-4 w-4" />
                New Appointment
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`/patients/${patient._id}/edit`}>
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardContent className="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2">
              <InfoRow label="Blood Group" value={patient.bloodGroup ?? "—"} />
              <InfoRow label="Date of Birth" value={patient.dob ? formatDate(patient.dob) : "—"} />
              <InfoRow label="Occupation" value={patient.occupation || "—"} />
              <InfoRow label="Address" value={patient.address || "—"} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appointments">
          <Card>
            <CardContent className="flex flex-col gap-3 pt-6">
              {appointments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No appointments recorded.</p>
              ) : (
                appointments.map((appt) => (
                  <div
                    key={appt._id}
                    className="flex items-center justify-between rounded-md border px-3 py-2"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {formatDate(appt.appointmentDate)} · {formatTime(appt.appointmentTime)}
                      </span>
                      <span className="text-xs text-muted-foreground">{appt.purpose}</span>
                    </div>
                    <StatusBadge status={appt.status} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing">
          <Card>
            <CardContent className="flex flex-col gap-3 pt-6">
              {bills.length === 0 ? (
                <p className="text-sm text-muted-foreground">No billing history.</p>
              ) : (
                bills.map((bill) => (
                  <div
                    key={bill._id}
                    className="flex items-center justify-between rounded-md border px-3 py-2"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{formatCurrency(bill.total)}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(bill.createdAt)} · {bill.paymentMode}
                      </span>
                    </div>
                    <StatusBadge status={bill.paymentStatus} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardContent className="pt-6">
              <p className="whitespace-pre-wrap text-sm">{patient.notes || "No notes yet."}</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  )
}
