import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { apiSuccess } from "@/lib/api-response"

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = (searchParams.get("q") ?? "").trim()

  if (!query) {
    return apiSuccess({ patients: [] })
  }

  await connectToDatabase()

  const pattern = new RegExp(escapeRegExp(query), "i")
  const patients = await Patient.find({
    $or: [{ name: pattern }, { patientId: pattern }, { phone: pattern }],
  })
    .sort({ name: 1 })
    .limit(10)
    .lean()

  return apiSuccess({ patients })
}
