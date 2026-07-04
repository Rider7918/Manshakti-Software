import { Schema, model, models, type Document } from "mongoose"
import { EXPENSE_CATEGORIES } from "@/lib/constants"

export { EXPENSE_CATEGORIES }

export interface ExpenseDocument extends Document {
  date: Date
  category: (typeof EXPENSE_CATEGORIES)[number]
  description?: string
  amount: number
  createdAt: Date
}

const ExpenseSchema = new Schema<ExpenseDocument>(
  {
    date: { type: Date, required: true, default: Date.now },
    category: { type: String, enum: EXPENSE_CATEGORIES, required: true },
    description: { type: String, trim: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

ExpenseSchema.index({ date: -1 })

export const Expense = models.Expense || model<ExpenseDocument>("Expense", ExpenseSchema)
