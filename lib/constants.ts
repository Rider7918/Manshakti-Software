export const GENDERS = ["Male", "Female", "Other"] as const
export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "Unknown",
] as const

export const APPOINTMENT_PURPOSES = ["Consultation", "Review", "Follow Up", "Emergency"] as const
export const APPOINTMENT_STATUSES = ["Scheduled", "Completed", "Cancelled", "No Show"] as const
export const PAYMENT_STATUSES = ["Paid", "Pending"] as const

export const PAYMENT_MODES = ["Cash", "UPI", "Card", "Pending"] as const
export const BILL_PAYMENT_STATUSES = ["Paid", "Pending"] as const

export const EXPENSE_CATEGORIES = [
  "Electricity",
  "Maintenance",
  "Stationery",
  "Toiletries",
  "Salary",
  "Cleaning",
  "Other",
] as const
