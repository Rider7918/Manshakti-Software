import { Schema, model, models, type Document, type Types } from "mongoose"
import { APPOINTMENT_PURPOSES, APPOINTMENT_STATUSES, PAYMENT_STATUSES } from "@/lib/constants"

export { APPOINTMENT_PURPOSES, APPOINTMENT_STATUSES, PAYMENT_STATUSES }

export interface AppointmentDocument extends Document {
  patient: Types.ObjectId
  appointmentDate: Date
  appointmentTime: string
  purpose: (typeof APPOINTMENT_PURPOSES)[number]
  status: (typeof APPOINTMENT_STATUSES)[number]
  consultationFee: number
  paymentStatus: (typeof PAYMENT_STATUSES)[number]
  remarks?: string
  createdAt: Date
}

const AppointmentSchema = new Schema<AppointmentDocument>(
  {
    patient: { type: Schema.Types.ObjectId, ref: "Patient", required: true },
    appointmentDate: { type: Date, required: true },
    appointmentTime: { type: String, required: true },
    purpose: { type: String, enum: APPOINTMENT_PURPOSES, required: true },
    status: { type: String, enum: APPOINTMENT_STATUSES, default: "Scheduled" },
    consultationFee: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "Pending" },
    remarks: { type: String, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

AppointmentSchema.index({ appointmentDate: 1 })
AppointmentSchema.index({ patient: 1 })
AppointmentSchema.index({ status: 1 })

export const Appointment =
  models.Appointment || model<AppointmentDocument>("Appointment", AppointmentSchema)
