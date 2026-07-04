import { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Bill } from "@/models/Bill"

function csvEscape(value: unknown) {
  const str = String(value ?? "")
  return `"${str.replace(/"/g, '""')}"`
}

export async function GET(request: NextRequest) {
  await connectToDatabase()

  const { searchParams } = new URL(request.url)
  const from = searchParams.get("from")
  const to = searchParams.get("to")

  const filter: Record<string, unknown> = {}
  if (from || to) {
    const range: Record<string, Date> = {}
    if (from) range.$gte = new Date(from)
    if (to) range.$lte = new Date(to)
    filter.createdAt = range
  }

  const bills = await Bill.find(filter)
    .populate("patient", "patientId name phone")
    .sort({ createdAt: -1 })
    .lean()

  const header = [
    "Date",
    "Patient ID",
    "Patient Name",
    "Consultation Fee",
    "Medicine Charge",
    "Other Charge",
    "Discount",
    "Total",
    "Payment Mode",
    "Payment Status",
  ]

  const rows = bills.map((bill) => {
    const patient = bill.patient as { patientId?: string; name?: string } | null
    return [
      new Date(bill.createdAt).toLocaleDateString("en-IN"),
      patient?.patientId ?? "",
      patient?.name ?? "",
      bill.consultationFee,
      bill.medicineCharge,
      bill.otherCharge,
      bill.discount,
      bill.total,
      bill.paymentMode,
      bill.paymentStatus,
    ]
  })

  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\r\n")

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="revenue-export-${Date.now()}.csv"`,
    },
  })
}
