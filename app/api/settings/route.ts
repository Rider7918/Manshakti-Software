import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Settings, getSettings, SETTINGS_ID } from "@/models/Settings"
import { settingsSchema } from "@/lib/validations"
import { apiError, apiSuccess } from "@/lib/api-response"

export async function GET() {
  await connectToDatabase()
  const settings = await getSettings()
  return apiSuccess(settings)
}

export async function PUT(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const parsed = settingsSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid settings data", 400)
  }

  await connectToDatabase()

  const settings = await Settings.findByIdAndUpdate(SETTINGS_ID, parsed.data, {
    returnDocument: "after",
    upsert: true,
    runValidators: true,
  })

  return apiSuccess(settings)
}
