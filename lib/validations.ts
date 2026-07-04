import { z } from "zod"
import {
  GENDERS,
  BLOOD_GROUPS,
  APPOINTMENT_PURPOSES,
  APPOINTMENT_STATUSES,
  PAYMENT_STATUSES,
  PAYMENT_MODES,
  BILL_PAYMENT_STATUSES,
  EXPENSE_CATEGORIES,
} from "@/lib/constants"

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
})

export const patientSchema = z.object({
  patientId: z.string().trim().min(1, "Patient ID is required"),
  name: z.string().trim().min(1, "Name is required"),
  age: z.coerce.number().int().min(0).max(150),
  gender: z.enum(GENDERS),
  phone: z.string().trim().min(5, "Enter a valid phone number"),
  address: z.string().trim().optional().or(z.literal("")),
  occupation: z.string().trim().optional().or(z.literal("")),
  bloodGroup: z.enum(BLOOD_GROUPS).optional(),
  dob: z.string().optional().or(z.literal("")),
  firstVisitDate: z.string().min(1, "First visit date is required"),
  notes: z.string().trim().optional().or(z.literal("")),
})

export type PatientInput = z.output<typeof patientSchema>
export type PatientFormInput = z.input<typeof patientSchema>

export const appointmentSchema = z.object({
  patient: z.string().min(1, "Select a patient"),
  appointmentDate: z.string().min(1, "Pick a date"),
  appointmentTime: z.string().min(1, "Pick a time"),
  purpose: z.enum(APPOINTMENT_PURPOSES),
  status: z.enum(APPOINTMENT_STATUSES),
  consultationFee: z.coerce.number().min(0),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  remarks: z.string().trim().optional().or(z.literal("")),
  recurringDays: z.coerce.number().int().min(0).max(365).optional(),
})

export type AppointmentInput = z.output<typeof appointmentSchema>
export type AppointmentFormInput = z.input<typeof appointmentSchema>

export const billSchema = z.object({
  patient: z.string().min(1),
  appointment: z.string().optional().or(z.literal("")),
  consultationFee: z.coerce.number().min(0),
  medicineCharge: z.coerce.number().min(0),
  otherCharge: z.coerce.number().min(0),
  discount: z.coerce.number().min(0),
  paymentMode: z.enum(PAYMENT_MODES),
  paymentStatus: z.enum(BILL_PAYMENT_STATUSES),
})

export type BillInput = z.output<typeof billSchema>
export type BillFormInput = z.input<typeof billSchema>

export const settingsSchema = z.object({
  clinicName: z.string().trim().min(1, "Clinic name is required"),
  doctorName: z.string().trim().min(1, "Doctor name is required"),
  defaultConsultationFee: z.coerce.number().min(0),
  clinicAddress: z.string().trim().optional().or(z.literal("")),
  phone: z.string().trim().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
})

export type SettingsInput = z.output<typeof settingsSchema>
export type SettingsFormInput = z.input<typeof settingsSchema>

export const expenseSchema = z.object({
  category: z.enum(EXPENSE_CATEGORIES),
  description: z.string().trim().optional().or(z.literal("")),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  date: z.string().min(1, "Date is required"),
})

export type ExpenseInput = z.output<typeof expenseSchema>
export type ExpenseFormInput = z.input<typeof expenseSchema>
