"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { billSchema, type BillInput, type BillFormInput } from "@/lib/validations"
import { apiFetch } from "@/lib/api-client"
import { PAYMENT_MODES, BILL_PAYMENT_STATUSES } from "@/lib/constants"
import type { Bill, Patient } from "@/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { PatientPicker } from "@/components/appointments/patient-picker"
import { formatCurrency } from "@/lib/format"

export function BillForm({
  initialPatient,
  appointmentId,
  defaultConsultationFee,
  bill,
}: {
  initialPatient?: Patient
  appointmentId?: string
  defaultConsultationFee?: number
  bill?: Bill
}) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isEditing = Boolean(bill)
  const billPatient = bill && typeof bill.patient !== "string" ? bill.patient : undefined

  const form = useForm<BillFormInput, unknown, BillInput>({
    resolver: zodResolver(billSchema),
    defaultValues: {
      patient: bill ? (typeof bill.patient === "string" ? bill.patient : bill.patient._id) : initialPatient?._id ?? "",
      appointment: bill?.appointment ?? appointmentId ?? "",
      consultationFee: bill?.consultationFee ?? defaultConsultationFee ?? 0,
      medicineCharge: bill?.medicineCharge ?? 0,
      otherCharge: bill?.otherCharge ?? 0,
      discount: bill?.discount ?? 0,
      paymentMode: bill?.paymentMode ?? "Cash",
      paymentStatus: bill?.paymentStatus ?? "Pending",
    },
  })

  const values = form.watch()
  const total = Math.max(
    0,
    (Number(values.consultationFee) || 0) +
      (Number(values.medicineCharge) || 0) +
      (Number(values.otherCharge) || 0) -
      (Number(values.discount) || 0)
  )

  async function onSubmit(values: BillInput) {
    setIsSubmitting(true)
    try {
      if (isEditing && bill) {
        await apiFetch(`/api/billing/${bill._id}`, {
          method: "PUT",
          body: JSON.stringify(values),
        })
        toast.success("Bill updated")
      } else {
        await apiFetch("/api/billing", {
          method: "POST",
          body: JSON.stringify(values),
        })
        toast.success("Bill saved")
      }
      router.push("/billing")
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {isEditing ? (
              <div className="sm:col-span-2">
                <p className="text-sm font-medium">Patient</p>
                <p className="text-sm text-muted-foreground">
                  {billPatient ? `${billPatient.name} (${billPatient.patientId})` : "—"}
                </p>
              </div>
            ) : (
              <FormField
                control={form.control}
                name="patient"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Patient</FormLabel>
                    <FormControl>
                      <PatientPicker
                        value={field.value}
                        onChange={field.onChange}
                        initialPatient={initialPatient}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="consultationFee"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Consultation Fee</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} {...field} value={(field.value as number | string) ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="medicineCharge"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Medicine Charges</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} {...field} value={(field.value as number | string) ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="otherCharge"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Other Charges</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} {...field} value={(field.value as number | string) ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="discount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Discount</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} {...field} value={(field.value as number | string) ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-col justify-end gap-1 rounded-md border bg-muted/50 px-3 py-2 sm:col-span-2">
              <span className="text-xs text-muted-foreground">Total</span>
              <span className="text-2xl font-semibold">{formatCurrency(total)}</span>
            </div>

            <FormField
              control={form.control}
              name="paymentMode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Mode</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select payment mode" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {PAYMENT_MODES.map((mode) => (
                        <SelectItem key={mode} value={mode}>
                          {mode}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="paymentStatus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select payment status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {BILL_PAYMENT_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="sm:col-span-2">
              <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : isEditing ? "Update Bill" : "Save Bill"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
