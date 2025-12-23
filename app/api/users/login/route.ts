import { type NextRequest, NextResponse } from "next/server"
import getClientPromise from "@/lib/mongodb"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    const client = await getClientPromise()
    const db = client.db("hr_system")

    const user = await db.collection("users").findOne({ username })

    if (!user) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Check if user is approved (except admins who are auto-approved)
    if (!user.approved && user.role !== "admin") {
      return NextResponse.json(
        {
          error: "Your account is pending admin approval",
        },
        { status: 403 },
      )
    }

    const passwordMatch = await bcrypt.compare(password, user.password)

    if (!passwordMatch) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    // Don't send password to client
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      user: {
        ...userWithoutPassword,
        id: user._id.toString(),
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
