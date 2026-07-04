import { config } from "dotenv"

config({ path: ".env.local" })

async function main() {
  const { connectToDatabase } = await import("../lib/mongodb")
  const { hashPassword } = await import("../lib/auth")
  const { User } = await import("../models/User")

  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local before seeding")
  }

  await connectToDatabase()

  const hashedPassword = await hashPassword(password)
  const result = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { email: email.toLowerCase(), password: hashedPassword },
    { upsert: true, returnDocument: "after" }
  )

  console.log(`Admin account ready: ${result.email}`)
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
