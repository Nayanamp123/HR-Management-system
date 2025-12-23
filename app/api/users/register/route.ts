import { type NextRequest, NextResponse } from "next/server"
import getClientPromise from "@/lib/mongodb"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password, name, role, profileImage, hourlyRate, allocatedHours } = body

    const client = await getClientPromise()
    const db = client.db("hr_system")

    // Check if user already exists
    const existingUser = await db.collection("users").findOne({ username })
    if (existingUser) {
      return NextResponse.json({ error: "Username already exists" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user with pending approval
    const newUser = {
      username,
      password: hashedPassword,
      name,
      role,
      profileImage: profileImage || null,
      approved: false, // All users need admin approval
      hourlyRate: role === "part-time" ? hourlyRate : null,
      allocatedHours: role === "part-time" ? allocatedHours : null,
      createdAt: new Date(),
    }

    await db.collection("users").insertOne(newUser)

    return NextResponse.json(
      {
        message: "Registration successful! Please wait for admin approval.",
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Registration failed" }, { status: 500 })
  }
}
