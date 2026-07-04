import Link from "next/link"
import { Plus } from "lucide-react"
import { listPatients } from "@/lib/patients"
import { Button } from "@/components/ui/button"
import { PatientsTable } from "@/components/patients/patients-table"

export const dynamic = "force-dynamic"

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; sortBy?: string; sortOrder?: string }>
}) {
  const params = await searchParams
  const raw = await listPatients({
    page: Number(params.page ?? 1),
    sortBy: params.sortBy,
    sortOrder: params.sortOrder as "asc" | "desc" | undefined,
  })
  const { patients, pagination } = JSON.parse(JSON.stringify(raw))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="text-sm text-muted-foreground">Manage your patient records</p>
        </div>
        <Button asChild size="lg">
          <Link href="/patients/new">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Patient</span>
          </Link>
        </Button>
      </div>

      <PatientsTable patients={patients} pagination={pagination} />
    </div>
  )
}
