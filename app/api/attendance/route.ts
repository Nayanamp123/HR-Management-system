import { type NextRequest, NextResponse } from "next/server"
import getClientPromise from "@/lib/mongodb"

// Get all attendance records
export async function GET(request: NextRequest) {
  try {
    const client = await getClientPromise()
    const db = client.db("hr_system")

    const records = await db.collection("attendance").find({}).toArray()

    return NextResponse.json({
      records: records.map((record) => ({
        ...record,
        id: record._id.toString(),
      })),
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 })
  }
}

// Create attendance record (check-in/check-out)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, userName, profileImage, type } = body // type: 'check-in' or 'check-out'

    const client = await getClientPromise()
    const db = client.db("hr_system")

    if (type === "check-in") {
      const newRecord = {
        userId,
        userName,
        profileImage,
        checkIn: new Date(),
        checkOut: null,
        totalHours: null,
        date: new Date().toISOString().split("T")[0],
      }

      await db.collection("attendance").insertOne(newRecord)
    } else {
      // Find today's check-in record and add check-out
      const today = new Date().toISOString().split("T")[0]
      const record = await db.collection("attendance").findOne({
        userId,
        date: today,
        checkOut: null,
      })

      if (record) {
        const checkInTime = new Date(record.checkIn).getTime()
        const checkOutTime = new Date().getTime()
        const totalHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2)

        await db.collection("attendance").updateOne(
          { _id: record._id },
          {
            $set: {
              checkOut: new Date(),
              totalHours: Number.parseFloat(totalHours),
            },
          },
        )
      }
    }

    return NextResponse.json({ message: "Attendance recorded" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to record attendance" }, { status: 500 })
  }
}
