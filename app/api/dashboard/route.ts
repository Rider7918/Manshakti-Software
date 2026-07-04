import { getDashboardData } from "@/lib/dashboard"
import { apiSuccess } from "@/lib/api-response"

export async function GET() {
  const data = await getDashboardData()
  return apiSuccess(data)
}
