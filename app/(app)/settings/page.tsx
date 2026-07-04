import { getSettings } from "@/models/Settings"
import { SettingsForm } from "@/components/settings/settings-form"

export const dynamic = "force-dynamic"

export default async function SettingsPage() {
  const raw = await getSettings()
  const settings = JSON.parse(JSON.stringify(raw))

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Configure your clinic details</p>
      </div>
      <SettingsForm
        initialValues={{
          clinicName: settings.clinicName ?? "",
          doctorName: settings.doctorName ?? "",
          defaultConsultationFee: settings.defaultConsultationFee ?? 0,
          clinicAddress: settings.clinicAddress ?? "",
          phone: settings.phone ?? "",
          email: settings.email ?? "",
        }}
      />
    </div>
  )
}
