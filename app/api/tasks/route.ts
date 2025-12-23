import { type NextRequest, NextResponse } from "next/server"
import getClientPromise from "@/lib/mongodb"
import { ObjectId } from "mongodb"

// Get all tasks
export async function GET(request: NextRequest) {
  try {
    const client = await getClientPromise()
    const db = client.db("hr_system")

    const tasks = await db.collection("tasks").find({}).toArray()

    return NextResponse.json({
      tasks: tasks.map((task) => ({
        ...task,
        id: task._id.toString(),
      })),
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 })
  }
}

// Create new task (admin assigns to employee)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      description,
      assignedToUserId,
      assignedToUserName,
      category, // DM Documentation, Lead Generation, Web Design
      assignedHours,
      profileImage,
    } = body

    const client = await getClientPromise()
    const db = client.db("hr_system")

    const newTask = {
      description,
      assignedToUserId,
      assignedToUserName,
      category, // Submenu under Digital Marketing
      assignedHours,
      profileImage,
      status: "pending",
      startTime: null,
      endTime: null,
      totalHours: null,
      timeStarted: null,
      createdAt: new Date(),
    }

    const result = await db.collection("tasks").insertOne(newTask)

    return NextResponse.json({
      message: "Task assigned successfully",
      taskId: result.insertedId.toString(),
    })
  } catch (error) {
    console.error("Task creation error:", error)
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 })
  }
}

// Update task
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { taskId, updates } = body

    const client = await getClientPromise()
    const db = client.db("hr_system")

    const finalUpdates = { ...updates }
    if (updates.startTime && updates.endTime) {
      const [startHour, startMinute] = updates.startTime.split(":").map(Number)
      const [endHour, endMinute] = updates.endTime.split(":").map(Number)

      const startMinutes = startHour * 60 + startMinute
      const endMinutes = endHour * 60 + endMinute
      const diffMinutes = Math.max(0, endMinutes - startMinutes)

      const hours = Math.floor(diffMinutes / 60)
      const minutes = diffMinutes % 60
      finalUpdates.totalHours = minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
    }

    finalUpdates.updatedAt = new Date()

    await db.collection("tasks").updateOne({ _id: new ObjectId(taskId) }, { $set: finalUpdates })

    return NextResponse.json({ message: "Task updated successfully" })
  } catch (error) {
    console.error("Task update error:", error)
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 })
  }
}
