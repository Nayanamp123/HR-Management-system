"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTasks } from "@/lib/task-context"
import type { Task } from "@/lib/task-context"

interface UpdateStatusDialogProps {
  task: Task
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function UpdateStatusDialog({ task, open, onOpenChange }: UpdateStatusDialogProps) {
  const { updateTask } = useTasks()
  const [status, setStatus] = useState<"in-progress" | "completed">(
    task.status === "pending" ? "in-progress" : (task.status as "in-progress" | "completed"),
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const now = new Date()
    const endTime = now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })

    // Calculate total hours
    const [startHour, startMinute] = task.startTime.split(":").map(Number)
    const [endHour, endMinute] = endTime.split(":").map(Number)

    const startMinutes = startHour * 60 + startMinute
    const endMinutes = endHour * 60 + endMinute
    const diffMinutes = endMinutes - startMinutes

    const hours = Math.floor(diffMinutes / 60)
    const minutes = diffMinutes % 60
    const totalHours = `${hours}h ${minutes}m`

    console.log("[v0] Updating task status:", { taskId: task.id, status, endTime, totalHours })

    updateTask(task.id, {
      status,
      endTime,
      totalHours,
    })

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update Task Status</DialogTitle>
          <DialogDescription>Set status - end time and total hours will be calculated automatically</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Task</Label>
            <p className="text-sm text-muted-foreground">{task.description}</p>
          </div>

          <div className="space-y-2">
            <Label>Start Time</Label>
            <p className="text-sm font-medium">{task.startTime}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Update Status *</Label>
            <Select value={status} onValueChange={(value: any) => setStatus(value)}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">End time will be recorded when you update the status</p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Update Status
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
