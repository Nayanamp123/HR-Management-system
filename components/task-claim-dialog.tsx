"use client"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock } from "lucide-react"

interface TaskClaimDialogProps {
  task: any
  open: boolean
  onOpenChange: (open: boolean) => void
  onClaimTask: (taskId: string, claimData: any) => Promise<void>
}

export function TaskClaimDialog({ task, open, onOpenChange, onClaimTask }: TaskClaimDialogProps) {
  const [loading, setLoading] = useState(false)

  const handleClaim = async () => {
    setLoading(true)
    try {
      const now = new Date()
      const claimedTime = now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })

      await onClaimTask(task.id, {
        status: "in-progress",
        claimedAt: claimedTime,
        startTime: claimedTime,
      })

      onOpenChange(false)
    } catch (error) {
      console.error("Failed to claim task:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Claim Task</DialogTitle>
          <DialogDescription>
            Start working on this task - start time will be recorded automatically
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="p-4 border rounded-lg bg-muted/50">
            <h3 className="font-semibold mb-2">{task.description}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Category</span>
                <span className="font-medium">{task.category}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Assigned Hours</span>
                <Badge variant="outline">{task.assignedHours}h</Badge>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground pt-2">
                <Clock className="w-4 h-4" />
                <span>start time will be recorded when you claim</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleClaim} disabled={loading} className="flex-1">
              {loading ? "Claiming..." : "Claim Task & Start"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
