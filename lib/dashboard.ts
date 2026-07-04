import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { Appointment } from "@/models/Appointment"
import { Bill } from "@/models/Bill"
import { Expense } from "@/models/Expense"

function startOfDay(date: Date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

function endOfDay(date: Date) {
  const d = new Date(date)
  d.setHours(23, 59, 59, 999)
  return d
}

export async function getDashboardData() {
  await connectToDatabase()

  const now = new Date()
  const todayStart = startOfDay(now)
  const todayEnd = endOfDay(now)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)

  const [
    todaysAppointments,
    patientsAddedThisMonth,
    totalPatients,
    monthlyRevenueResult,
    monthlyExpenseResult,
    revenueByMonth,
    recentPatients,
    upcomingAppointments,
  ] = await Promise.all([
    Appointment.find({ appointmentDate: { $gte: todayStart, $lte: todayEnd } })
      .populate("patient", "patientId name phone")
      .sort({ appointmentTime: 1 })
      .lean(),
    Patient.countDocuments({ firstVisitDate: { $gte: monthStart } }),
    Patient.countDocuments({}),
    Bill.aggregate([
      { $match: { paidDate: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Expense.aggregate([
      { $match: { date: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Bill.aggregate([
      { $match: { paidDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: "$paidDate" }, month: { $month: "$paidDate" } },
          total: { $sum: "$total" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    Patient.find({}).sort({ createdAt: -1 }).limit(10).lean(),
    Appointment.find({ appointmentDate: { $gte: todayStart }, status: "Scheduled" })
      .populate("patient", "patientId name phone")
      .sort({ appointmentDate: 1, appointmentTime: 1 })
      .limit(10)
      .lean(),
  ])

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const revenueChart: { month: string; total: number }[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const match = revenueByMonth.find(
      (r) => r._id.year === d.getFullYear() && r._id.month === d.getMonth() + 1
    )
    revenueChart.push({ month: monthNames[d.getMonth()], total: match?.total ?? 0 })
  }

  return {
    cards: {
      todaysAppointmentsCount: todaysAppointments.length,
      patientsAddedThisMonth,
      monthlyRevenue: monthlyRevenueResult[0]?.total ?? 0,
      monthlyExpenses: monthlyExpenseResult[0]?.total ?? 0,
      totalPatients,
    },
    todaysAppointments,
    revenueChart,
    recentPatients,
    upcomingAppointments,
  }
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>
