"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pencil, Clock, RefreshCw } from "lucide-react"
import { useTasks } from "@/lib/task-context"
import { useAuth } from "@/lib/auth-context"
import { EditTaskDialog } from "@/components/edit-task-dialog"
import { UpdateStatusDialog } from "@/components/update-status-dialog"
import type { Task } from "@/lib/task-context"
import Image from "next/image"

interface TaskTableProps {
  selectedEmployeeId?: string
}

export function TaskTable({ selectedEmployeeId = "all" }: TaskTableProps) {
  const { tasks } = useTasks()
  const { user } = useAuth()
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [updatingTask, setUpdatingTask] = useState<Task | null>(null)

  const getStatusColor = (status: Task["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-700 border-green-200"
      case "in-progress":
        return "bg-blue-500/10 text-blue-700 border-blue-200"
      case "pending":
        return "bg-yellow-500/10 text-yellow-700 border-yellow-200"
      default:
        return "bg-gray-500/10 text-gray-700 border-gray-200"
    }
  }

  let filteredTasks = tasks.filter((task) => task.isClaimed !== false)
  if (user?.role === "admin") {
    if (selectedEmployeeId !== "all") {
      filteredTasks = filteredTasks.filter((task) => task.userId === selectedEmployeeId)
    }
  } else {
    filteredTasks = filteredTasks.filter((task) => task.userId === user?.id)
  }

  // Sort tasks by date (latest first)
  const sortedTasks = [...filteredTasks].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Date</TableHead>
              {user?.role === "admin" && <TableHead className="font-semibold">Employee</TableHead>}
              <TableHead className="font-semibold">Task</TableHead>
              <TableHead className="font-semibold">Start Time</TableHead>
              <TableHead className="font-semibold">End Time</TableHead>
              <TableHead className="font-semibold">Assigned Hours</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Total Hours</TableHead>
              <TableHead className="font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={user?.role === "admin" ? 9 : 8} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <Clock className="w-8 h-8" />
                    <p>No tasks recorded yet</p>
                    <p className="text-sm">
                      {user?.role === "admin"
                        ? "No employee tasks have been created yet"
                        : 'Click "Add Task" button to create your first task'}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              sortedTasks.map((task) => (
                <TableRow key={task.id} className="hover:bg-muted/30">
                  <TableCell className="font-medium">{task.date}</TableCell>
                  {user?.role === "admin" && (
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {task.profileImage ? (
                          <Image
                            src={task.profileImage || "/placeholder.svg"}
                            alt={task.username}
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs">
                            {task.username?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="font-medium">{task.username || "Unknown"}</span>
                      </div>
                    </TableCell>
                  )}
                  <TableCell className="max-w-xs">
                    <div className="truncate">{task.description}</div>
                  </TableCell>
                  <TableCell>{task.startTime}</TableCell>
                  <TableCell>{task.endTime || "-"}</TableCell>
                  <TableCell>{task.assignedHours ? `${task.assignedHours}h` : "-"}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(task.status)} variant="outline">
                      {task.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold">{task.totalHours || "-"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      {user?.role === "staff" && task.status === "pending" && (
                        <Button variant="ghost" size="sm" onClick={() => setUpdatingTask(task)} title="Update Status">
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                      )}
                      {user?.role === "admin" && (
                        <Button variant="ghost" size="sm" onClick={() => setEditingTask(task)} title="Edit Task">
                          <Pencil className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {updatingTask && (
        <UpdateStatusDialog
          task={updatingTask}
          open={!!updatingTask}
          onOpenChange={(open) => !open && setUpdatingTask(null)}
        />
      )}

      {editingTask && (
        <EditTaskDialog
          task={editingTask}
          open={!!editingTask}
          onOpenChange={(open) => !open && setEditingTask(null)}
        />
      )}
    </>
  )
}
