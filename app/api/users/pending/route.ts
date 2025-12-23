import { type NextRequest, NextResponse } from "next/server"
import getClientPromise from "@/lib/mongodb"

// Get pending users awaiting approval
export async function GET(request: NextRequest) {
  try {
    const client = await getClientPromise()
    const db = client.db("hr_system")

    const pendingUsers = await db.collection("users").find({ approved: false }).toArray()

    return NextResponse.json({
      users: pendingUsers.map((user) => ({
        ...user,
        id: user._id.toString(),
        password: undefined, // Don't send passwords
      })),
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch pending users" }, { status: 500 })
  }
}
