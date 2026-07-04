import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { User } from "@/models/User"
import { comparePassword, setAuthCookie, signAuthToken } from "@/lib/auth"
import { apiError, apiSuccess } from "@/lib/api-response"
import { checkRateLimit } from "@/lib/rate-limit"
import { loginSchema } from "@/lib/validations"

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown"
  const rateLimit = checkRateLimit(`login:${ip}`)
  if (!rateLimit.allowed) {
    return apiError("Too many login attempts. Please try again later.", 429)
  }

  const body = await request.json().catch(() => null)
  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return apiError("Invalid email or password", 400)
  }

  await connectToDatabase()
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() })
  if (!user) {
    return apiError("Invalid email or password", 401)
  }

  const passwordMatches = await comparePassword(parsed.data.password, user.password)
  if (!passwordMatches) {
    return apiError("Invalid email or password", 401)
  }

  const token = await signAuthToken({ userId: user._id.toString(), email: user.email })
  await setAuthCookie(token)

  return apiSuccess({ email: user.email })
}
