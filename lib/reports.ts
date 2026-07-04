import { connectToDatabase } from "@/lib/mongodb"
import { Patient } from "@/models/Patient"
import { Appointment } from "@/models/Appointment"
import { Bill } from "@/models/Bill"

export async function getReportsData(from?: Date, to?: Date) {
  await connectToDatabase()

  const now = new Date()
  const rangeFrom = from ?? new Date(now.getFullYear(), now.getMonth(), 1)
  const rangeTo = to ?? now

  const [
    patientCount,
    revenueResult,
    appointmentCount,
    mostFrequentPatients,
    pendingPayments,
  ] = await Promise.all([
    Patient.countDocuments({ createdAt: { $gte: rangeFrom, $lte: rangeTo } }),
    Bill.aggregate([
      { $match: { paidDate: { $gte: rangeFrom, $lte: rangeTo } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Appointment.countDocuments({ appointmentDate: { $gte: rangeFrom, $lte: rangeTo } }),
    Appointment.aggregate([
      { $match: { appointmentDate: { $gte: rangeFrom, $lte: rangeTo } } },
      { $group: { _id: "$patient", visits: { $sum: 1 } } },
      { $sort: { visits: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "patients",
          localField: "_id",
          foreignField: "_id",
          as: "patient",
        },
      },
      { $unwind: "$patient" },
      {
        $project: {
          visits: 1,
          "patient.patientId": 1,
          "patient.name": 1,
          "patient.phone": 1,
        },
      },
    ]),
    Bill.find({ paymentStatus: "Pending", createdAt: { $gte: rangeFrom, $lte: rangeTo } })
      .populate("patient", "patientId name phone")
      .sort({ createdAt: -1 })
      .lean(),
  ])

  return {
    range: { from: rangeFrom, to: rangeTo },
    patientCount,
    monthlyRevenue: revenueResult[0]?.total ?? 0,
    appointmentCount,
    mostFrequentPatients,
    pendingPayments,
  }
}
