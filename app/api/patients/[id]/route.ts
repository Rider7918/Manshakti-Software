import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { Appointment } from "@/models/Appointment"
import { Bill } from "@/models/Bill"
import { patientSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"
import { isDuplicateKeyError } from "@/lib/mongo-errors"
import { getPatientProfile } from "@/lib/patient-profile"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const profile = await getPatientProfile(id)
  if (!profile) {
    return apiError("Patient not found", 404)
  }

  return apiSuccess(profile)
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  const body = await request.json().catch(() => null)
  const parsed = patientSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid patient data", 400)
  }

  await connectToDatabase()

  try {
    const patient = await Patient.findByIdAndUpdate(
      id,
      {
        ...parsed.data,
        dob: parsed.data.dob ? new Date(parsed.data.dob) : undefined,
        firstVisitDate: new Date(parsed.data.firstVisitDate),
      },
      { returnDocument: "after", runValidators: true }
    ).lean()

    if (!patient) {
      return apiError("Patient not found", 404)
    }

    return apiSuccess(patient)
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return apiError(`Patient ID "${parsed.data.patientId}" is already in use`, 409)
    }
    throw error
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params
  await connectToDatabase()

  const patient = await Patient.findByIdAndDelete(id).lean()
  if (!patient) {
    return apiError("Patient not found", 404)
  }

  await Promise.all([
    Appointment.deleteMany({ patient: id }),
    Bill.deleteMany({ patient: id }),
  ])

  return apiSuccess({ deleted: true })
}
