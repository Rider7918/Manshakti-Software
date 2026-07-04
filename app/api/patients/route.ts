import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { patientSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"
import { isDuplicateKeyError } from "@/lib/mongo-errors"
import { listPatients } from "@/lib/patients"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const result = await listPatients({
    page: Number(searchParams.get("page") ?? 1),
    limit: Number(searchParams.get("limit") ?? 20),
    sortBy: searchParams.get("sortBy") ?? undefined,
    sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") ?? undefined,
  })

  return apiSuccess(result)
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const parsed = patientSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid patient data", 400)
  }

  await connectToDatabase()

  try {
    const patient = await Patient.create({
      ...parsed.data,
      dob: parsed.data.dob ? new Date(parsed.data.dob) : undefined,
      firstVisitDate: new Date(parsed.data.firstVisitDate),
    })

    return apiSuccess(patient, 201)
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return apiError(`Patient ID "${parsed.data.patientId}" is already in use`, 409)
    }
    throw error
  }
}
