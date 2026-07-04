export type Gender = "Male" | "Female" | "Other"
export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-" | "Unknown"

export type AppointmentPurpose = "Consultation" | "Review" | "Follow Up" | "Emergency"
export type AppointmentStatus = "Scheduled" | "Completed" | "Cancelled" | "No Show"
export type PaymentStatus = "Paid" | "Pending"
export type PaymentMode = "Cash" | "UPI" | "Card" | "Pending"

export interface Patient {
  _id: string
  patientId: string
  name: string
  age: number
  gender: Gender
  phone: string
  address?: string
  occupation?: string
  bloodGroup?: BloodGroup
  dob?: string
  firstVisitDate: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface PatientRef {
  _id: string
  patientId: string
  name: string
  phone: string
}

export interface Appointment {
  _id: string
  patient: PatientRef | string
  appointmentDate: string
  appointmentTime: string
  purpose: AppointmentPurpose
  status: AppointmentStatus
  consultationFee: number
  paymentStatus: PaymentStatus
  remarks?: string
  createdAt: string
}

export interface Bill {
  _id: string
  patient: PatientRef | string
  appointment?: string
  consultationFee: number
  medicineCharge: number
  otherCharge: number
  discount: number
  total: number
  paymentMode: PaymentMode
  paymentStatus: PaymentStatus
  paidDate?: string
  createdAt: string
}

export type ExpenseCategory =
  | "Electricity"
  | "Maintenance"
  | "Stationery"  
  | "Toiletries"
  | "Salary"
  | "Cleaning"
  | "Other"

export interface Expense {
  _id: string
  date: string
  category: ExpenseCategory
  description?: string
  amount: number
  createdAt: string
}

export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
