import { Schema, model, models, type Document } from "mongoose"
import { GENDERS, BLOOD_GROUPS } from "@/lib/constants"

export { GENDERS, BLOOD_GROUPS }

export interface PatientDocument extends Document {
  patientId: string
  name: string
  age: number
  gender: (typeof GENDERS)[number]
  phone: string
  address?: string
  occupation?: string
  bloodGroup?: (typeof BLOOD_GROUPS)[number]
  dob?: Date
  firstVisitDate: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const PatientSchema = new Schema<PatientDocument>(
  {
    patientId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 150 },
    gender: { type: String, enum: GENDERS, required: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    occupation: { type: String, trim: true },
    bloodGroup: { type: String, enum: BLOOD_GROUPS },
    dob: { type: Date },
    firstVisitDate: { type: Date, required: true, default: Date.now },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
)

PatientSchema.index({ name: 1 })
PatientSchema.index({ phone: 1 })
PatientSchema.index({ createdAt: -1 })

export const Patient = models.Patient || model<PatientDocument>("Patient", PatientSchema)
