import { Schema, model, models, type Document } from "mongoose"

export interface SettingsDocument extends Document<string> {
  clinicName: string
  doctorName: string
  defaultConsultationFee: number
  clinicAddress?: string
  phone?: string
  email?: string
  logoUrl?: string
}

const SettingsSchema = new Schema<SettingsDocument>({
  _id: { type: String },
  clinicName: { type: String, required: true, default: "Manashakti Clinic" },
  doctorName: { type: String, required: true, default: "Doctor" },
  defaultConsultationFee: { type: Number, default: 0 },
  clinicAddress: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true },
  logoUrl: { type: String, trim: true },
})

export const Settings = models.Settings || model<SettingsDocument>("Settings", SettingsSchema)

const SETTINGS_ID = "clinic-settings"

export async function getSettings() {
  let settings = await Settings.findById(SETTINGS_ID)
  if (!settings) {
    settings = await Settings.create({ _id: SETTINGS_ID })
  }
  return settings
}

export { SETTINGS_ID }
