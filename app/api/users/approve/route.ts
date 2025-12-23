import { type NextRequest, NextResponse } from "next/server"
import getClientPromise from "@/lib/mongodb"
import { ObjectId } from "mongodb"

export async function POST(request: NextRequest) {
  try {
    const { userId, hourlyRate, allocatedHours } = await request.json()

    const client = await getClientPromise()
    const db = client.db("hr_system")

    const updateData: any = { approved: true }

    // If part-time employee, add hourly rate and allocated hours
    if (hourlyRate) updateData.hourlyRate = hourlyRate
    if (allocatedHours) updateData.allocatedHours = allocatedHours

    await db.collection("users").updateOne({ _id: new ObjectId(userId) }, { $set: updateData })

    return NextResponse.json({ message: "User approved successfully" })
  } catch (error) {
    return NextResponse.json({ error: "Failed to approve user" }, { status: 500 })
  }
}
