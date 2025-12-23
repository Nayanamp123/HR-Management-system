"use client"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, AlertCircle } from "lucide-react"

interface TaskCompleteDialogProps {
  task: any
  open: boolean
  onOpenChange: (open: boolean) => void
  onCompleteTask: (taskId: string, completeData: any) => Promise<void>
}

export function TaskCompleteDialog({ task, open, onOpenChange, onCompleteTask }: TaskCompleteDialogProps) {
  const [loading, setLoading] = useState(false)

  const calculateHours = () => {
    if (!task.startTime) return { hours: 0, minutes: 0, totalHours: "0h" }

    const [startHour, startMinute] = task.startTime.split(":").map(Number)
    const now = new Date()
    const endHour = now.getHours()
    const endMinute = now.getMinutes()

    const startMinutes = startHour * 60 + startMinute
    const endMinutes = endHour * 60 + endMinute
    const diffMinutes = Math.max(0, endMinutes - startMinutes)

    const hours = Math.floor(diffMinutes / 60)
    const minutes = diffMinutes % 60
    const totalHours = minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`

    return { hours, minutes, totalHours }
  }

  const timeInfo = calculateHours()
  const isOvertime = timeInfo.hours > task.assignedHours
  const difference = Math.abs(timeInfo.hours - task.assignedHours)

  const handleComplete = async () => {
    setLoading(true)
    try {
      const now = new Date()
      const endTime = now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })

      await onCompleteTask(task.id, {
        status: "completed",
        endTime,
        totalHours: timeInfo.totalHours,
        completedAt: endTime,
      })

      onOpenChange(false)
    } catch (error) {
      console.error("Failed to complete task:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Task</DialogTitle>
          <DialogDescription>
            Mark this task as completed - end time will be recorded automatically
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 border rounded-lg bg-muted/50">
            <h3 className="font-semibold mb-3">{task.description}</h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Start Time</span>
                <span className="font-medium">{task.startTime || "-"}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">End Time</span>
                <span className="font-medium">
                  {new Date().toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>

              <div className="border-t pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Assigned Hours</span>
                  <Badge variant="outline">{task.assignedHours}h</Badge>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Actual Hours</span>
                  <Badge
                    className={
                      isOvertime
                        ? "bg-orange-500/20 text-orange-700 border-orange-200"
                        : "bg-green-500/20 text-green-700 border-green-200"
                    }
                  >
                    {timeInfo.totalHours}
                  </Badge>
                </div>

                {isOvertime ? (
                  <div className="flex items-center gap-2 p-2 bg-orange-500/10 text-orange-700 rounded border border-orange-200">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span className="text-xs font-medium">+{difference}h overtime</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-green-500/10 text-green-700 rounded border border-green-200">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span className="text-xs font-medium">{difference}h remaining from assigned</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleComplete} disabled={loading} className="flex-1">
              {loading ? "Completing..." : "Complete Task & End"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
