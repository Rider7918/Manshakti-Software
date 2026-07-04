import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"

export interface ListPatientsOptions {
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: "asc" | "desc"
}

const SORTABLE_FIELDS = new Set(["name", "age", "createdAt", "firstVisitDate", "patientId"])

export async function listPatients(options: ListPatientsOptions = {}) {
  await connectToDatabase()

  const page = Math.max(1, options.page ?? 1)
  const limit = Math.min(100, Math.max(1, options.limit ?? 20))
  const sortBy = SORTABLE_FIELDS.has(options.sortBy ?? "") ? options.sortBy! : "createdAt"
  const sortOrder = options.sortOrder === "asc" ? 1 : -1

  const [patients, total] = await Promise.all([
    Patient.find({})
      .sort({ [sortBy]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Patient.countDocuments({}),
  ])

  return {
    patients,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  }
}
