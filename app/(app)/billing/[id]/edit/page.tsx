import { notFound } from "next/navigation"
import { connectToDatabase } from "@/lib/mongodb"
import { Bill } from "@/models/Bill"
import { BillForm } from "@/components/billing/bill-form"
import type { Bill as BillType } from "@/types"

export const dynamic = "force-dynamic"

export default async function EditBillPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  await connectToDatabase()
  const raw = await Bill.findById(id).populate("patient", "patientId name phone").lean()
  if (!raw) {
    notFound()
  }
  const bill = JSON.parse(JSON.stringify(raw)) as BillType

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Bill</h1>
        <p className="text-sm text-muted-foreground">Update charges or mark this bill as paid</p>
      </div>
      <BillForm bill={bill} />
    </div>
  )
}
