import { NextResponse } from "next/server"
import getClientPromise from "@/lib/mongodb"

// Get all approved staff and part-time employees
export async function GET() {
  try {
    const client = await getClientPromise()
    const db = client.db("hr_system")

    const approvedUsers = await db
      .collection("users")
      .find({
        approved: true,
        role: { $in: ["staff", "part-time"] },
      })
      .toArray()

    return NextResponse.json({
      users: approvedUsers.map((user) => ({
        ...user,
        id: user._id.toString(),
        password: undefined,
      })),
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}
