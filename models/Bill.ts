import { Schema, model, models, type Document, type Types } from "mongoose"
import { PAYMENT_MODES, BILL_PAYMENT_STATUSES } from "@/lib/constants"

export { PAYMENT_MODES, BILL_PAYMENT_STATUSES }

export interface BillDocument extends Document {
  patient: Types.ObjectId
  appointment?: Types.ObjectId
  consultationFee: number
  medicineCharge: number
  otherCharge: number
  discount: number
  total: number
  paymentMode: (typeof PAYMENT_MODES)[number]
  paymentStatus: (typeof BILL_PAYMENT_STATUSES)[number]
  paidDate?: Date
  createdAt: Date
}

const BillSchema = new Schema<BillDocument>(
  {
    patient: { type: Schema.Types.ObjectId, ref: "Patient", required: true },
    appointment: { type: Schema.Types.ObjectId, ref: "Appointment" },
    consultationFee: { type: Number, default: 0 },
    medicineCharge: { type: Number, default: 0 },
    otherCharge: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentMode: { type: String, enum: PAYMENT_MODES, default: "Cash" },
    paymentStatus: { type: String, enum: BILL_PAYMENT_STATUSES, default: "Pending" },
    paidDate: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

BillSchema.index({ patient: 1 })
BillSchema.index({ paidDate: 1 })
BillSchema.index({ createdAt: -1 })

export const Bill = models.Bill || model<BillDocument>("Bill", BillSchema)
