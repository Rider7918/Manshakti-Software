import { NextRequest } from "next/server"
import { getReportsData } from "@/lib/reports"
import { apiSuccess } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const from = searchParams.get("from") ? new Date(searchParams.get("from")!) : undefined
  const to = searchParams.get("to") ? new Date(searchParams.get("to")!) : undefined

  const data = await getReportsData(from, to)
  return apiSuccess(data)
}
