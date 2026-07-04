"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { apiFetch } from "@/lib/api-client"
import { formatDate } from "@/lib/format"
import type { Patient, Pagination } from "@/types"

export function PatientsTable({
  patients,
  pagination,
}: {
  patients: Patient[]
  pagination: Pagination
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [deleteTarget, setDeleteTarget] = useState<Patient | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const sortBy = searchParams.get("sortBy") ?? "createdAt"
  const sortOrder = searchParams.get("sortOrder") ?? "desc"

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([key, value]) => params.set(key, value))
    router.push(`/patients?${params.toString()}`)
  }

  function toggleSort(field: string) {
    if (sortBy === field) {
      updateParams({ sortBy: field, sortOrder: sortOrder === "asc" ? "desc" : "asc" })
    } else {
      updateParams({ sortBy: field, sortOrder: "asc" })
    }
  }

  function sortIcon(field: string) {
    if (sortBy !== field) return <ArrowUpDown className="ml-1 h-3.5 w-3.5" />
    return sortOrder === "asc" ? (
      <ArrowUp className="ml-1 h-3.5 w-3.5" />
    ) : (
      <ArrowDown className="ml-1 h-3.5 w-3.5" />
    )
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await apiFetch(`/api/patients/${deleteTarget._id}`, { method: "DELETE" })
      toast.success("Patient deleted")
      setDeleteTarget(null)
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete patient")
    } finally {
      setIsDeleting(false)
    }
  }

  const columns = useMemo<ColumnDef<Patient>[]>(
    () => [
      { accessorKey: "patientId", header: "Patient ID" },
      { accessorKey: "name", header: "Name" },
      {
        id: "ageGender",
        header: "Age / Sex",
        cell: ({ row }) => `${row.original.age} yrs, ${row.original.gender}`,
      },
      { accessorKey: "phone", header: "Phone" },
      {
        accessorKey: "firstVisitDate",
        header: "First Visit",
        cell: ({ row }) => formatDate(row.original.firstVisitDate),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href={`/patients/${row.original._id}`}>View</Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive hover:text-destructive"
              onClick={() => setDeleteTarget(row.original)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: patients,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="hidden overflow-x-auto rounded-md border md:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const sortableField =
                    header.column.id === "patientId" || header.column.id === "name"
                      ? header.column.id
                      : header.column.id === "firstVisitDate"
                      ? "firstVisitDate"
                      : null
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : sortableField ? (
                        <button
                          className="flex items-center font-medium"
                          onClick={() => toggleSort(sortableField)}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sortIcon(sortableField)}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  No patients found.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {patients.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No patients found.</p>
        ) : (
          patients.map((patient) => (
            <Link
              key={patient._id}
              href={`/patients/${patient._id}`}
              className="flex flex-col gap-1 rounded-md border p-4 hover:bg-muted"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{patient.name}</span>
                <Badge variant="secondary">{patient.patientId}</Badge>
              </div>
              <span className="text-sm text-muted-foreground">
                {patient.gender}, {patient.age} yrs · {patient.phone}
              </span>
              <span className="text-xs text-muted-foreground">
                First visit {formatDate(patient.firstVisitDate)}
              </span>
            </Link>
          ))
        )}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {pagination.page} of {pagination.pages} · {pagination.total} patients
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page <= 1}
            onClick={() => updateParams({ page: String(pagination.page - 1) })}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page >= pagination.pages}
            onClick={() => updateParams({ page: String(pagination.page + 1) })}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete patient?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {deleteTarget?.name} ({deleteTarget?.patientId}) along with
              their appointments and billing history. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
