import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const STATUS_STYLES: Record<string, string> = {
  Scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  Completed: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  Cancelled: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  "No Show": "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  Paid: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  Pending: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("border-0 font-medium", STATUS_STYLES[status])}>
      {status}
    </Badge>
  )
}
