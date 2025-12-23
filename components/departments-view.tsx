"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, AlertCircle, ChevronRight, Plus, Play, CheckCircle2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { AssignTaskDialog } from "@/components/assign-task-dialog"
import { TaskClaimDialog } from "@/components/task-claim-dialog"
import { TaskCompleteDialog } from "@/components/task-complete-dialog"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const DM_CATEGORIES = ["DM Documentation", "Lead Generation", "Web Design"]

export function DepartmentsView() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [showAssignDialog, setShowAssignDialog] = useState(false)
  const [selectedClaimTask, setSelectedClaimTask] = useState<any>(null)
  const [selectedCompleteTask, setSelectedCompleteTask] = useState<any>(null)
  const [isOpen, setIsOpen] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await fetch("/api/tasks")
      const data = await response.json()
      setTasks(data.tasks || [])
    } catch (error) {
      console.error("Failed to fetch tasks:", error)
    }
  }

  const displayTasks = user?.role === "admin" ? tasks : tasks.filter((task) => task.assignedToUserId === user?.id)

  const getTimeRemaining = (task: any) => {
    if (!task.startTime || !task.assignedHours) return null

    const [startHour, startMinute] = task.startTime.split(":").map(Number)
    const now = new Date()
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()

    const startMinutes = startHour * 60 + startMinute
    const currentMinutes = currentHour * 60 + currentMinute
    const elapsedMinutes = Math.max(0, currentMinutes - startMinutes)
    const elapsedHours = elapsedMinutes / 60
    const remainingHours = task.assignedHours - elapsedHours

    return {
      remaining: remainingHours,
      elapsed: elapsedHours,
      isOverdue: remainingHours < 0,
      isWarning: remainingHours > 0 && remainingHours < task.assignedHours * 0.25,
    }
  }

  const handleClaimTask = async (taskId: string, claimData: any) => {
    try {
      await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId,
          updates: {
            ...claimData,
            claimedBy: user?.id,
            claimedByName: user?.username,
          },
        }),
      })
      await fetchTasks()
    } catch (error) {
      console.error("Failed to claim task:", error)
    }
  }

  const handleCompleteTask = async (taskId: string, completeData: any) => {
    try {
      await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId,
          updates: completeData,
        }),
      })
      await fetchTasks()
    } catch (error) {
      console.error("Failed to complete task:", error)
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Digital Marketing Department</h1>
          <p className="text-muted-foreground mt-1">
            {user?.role === "admin"
              ? "Manage and assign tasks to employees"
              : "View and manage your assigned tasks by category"}
          </p>
        </div>
        {user?.role === "admin" && (
          <Button onClick={() => setShowAssignDialog(true)} size="lg">
            <Plus className="w-4 h-4 mr-2" />
            Assign Task
          </Button>
        )}
      </div>

      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <Card>
          <CollapsibleTrigger className="w-full">
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle>Digital Marketing Departments</CardTitle>
                  <Badge variant="secondary">{displayTasks.length} tasks</Badge>
                </div>
                <ChevronRight className={`w-5 h-5 transition-transform ${isOpen ? "rotate-90" : ""}`} />
              </div>
            </CardHeader>
          </CollapsibleTrigger>

          <CollapsibleContent>
            <CardContent className="space-y-4">
              {DM_CATEGORIES.map((category) => {
                const categoryTasks = displayTasks.filter((task) => task.category === category)

                return (
                  <div key={category} className="space-y-3">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      {category}
                      <Badge variant="outline">{categoryTasks.length}</Badge>
                    </h3>

                    {categoryTasks.length === 0 ? (
                      <p className="text-sm text-muted-foreground pl-4">No tasks assigned</p>
                    ) : (
                      categoryTasks.map((task) => {
                        const timeInfo = getTimeRemaining(task)
                        const isStaffView = user?.role !== "admin"

                        return (
                          <div key={task.id} className="p-4 border rounded-lg ml-4 bg-card">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <p className="font-medium text-base">{task.description}</p>
                                {user?.role === "admin" && (
                                  <p className="text-sm text-muted-foreground mt-1">
                                    Assigned to: {task.assignedToUserName}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                                  <Badge
                                    variant={
                                      task.status === "completed"
                                        ? "default"
                                        : task.status === "in-progress"
                                          ? "secondary"
                                          : "outline"
                                    }
                                  >
                                    {task.status}
                                  </Badge>
                                  <span className="text-muted-foreground flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {task.assignedHours}h assigned
                                  </span>

                                  {task.startTime && (
                                    <span className="text-muted-foreground text-xs">Check-in: {task.startTime}</span>
                                  )}
                                  {task.endTime && (
                                    <span className="text-muted-foreground text-xs">Check-out: {task.endTime}</span>
                                  )}
                                  {task.totalHours && (
                                    <Badge variant="secondary" className="text-xs">
                                      Actual: {task.totalHours}
                                    </Badge>
                                  )}
                                </div>
                              </div>

                              {timeInfo && task.status === "in-progress" && (
                                <div
                                  className={`text-right px-3 py-2 rounded-lg whitespace-nowrap ${
                                    timeInfo.isOverdue
                                      ? "bg-red-500/10 text-red-600"
                                      : timeInfo.isWarning
                                        ? "bg-yellow-500/10 text-yellow-600"
                                        : "bg-green-500/10 text-green-600"
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    {timeInfo.isOverdue ? (
                                      <AlertCircle className="w-4 h-4" />
                                    ) : (
                                      <Clock className="w-4 h-4" />
                                    )}
                                    <div>
                                      <p className="text-xs font-medium">
                                        {timeInfo.isOverdue ? "Overdue" : "Remaining"}
                                      </p>
                                      <p className="text-lg font-bold">{Math.abs(timeInfo.remaining).toFixed(1)}h</p>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {isStaffView && task.status === "pending" && (
                              <div className="mt-4 pt-4 border-t">
                                <Button
                                  onClick={() => setSelectedClaimTask(task)}
                                  size="sm"
                                  className="w-full"
                                  variant="default"
                                >
                                  <Play className="w-4 h-4 mr-2" />
                                  Claim Task & Start Time
                                </Button>
                              </div>
                            )}

                            {isStaffView && task.status === "in-progress" && (
                              <div className="mt-4 pt-4 border-t">
                                <Button
                                  onClick={() => setSelectedCompleteTask(task)}
                                  size="sm"
                                  className="w-full"
                                  variant="default"
                                >
                                  <CheckCircle2 className="w-4 h-4 mr-2" />
                                  Complete Task & End Time
                                </Button>
                              </div>
                            )}
                          </div>
                        )
                      })
                    )}
                  </div>
                )
              })}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {showAssignDialog && user?.role === "admin" && (
        <AssignTaskDialog open={showAssignDialog} onOpenChange={setShowAssignDialog} onTaskAssigned={fetchTasks} />
      )}

      {selectedClaimTask && (
        <TaskClaimDialog
          task={selectedClaimTask}
          open={!!selectedClaimTask}
          onOpenChange={() => setSelectedClaimTask(null)}
          onClaimTask={handleClaimTask}
        />
      )}

      {selectedCompleteTask && (
        <TaskCompleteDialog
          task={selectedCompleteTask}
          open={!!selectedCompleteTask}
          onOpenChange={() => setSelectedCompleteTask(null)}
          onCompleteTask={handleCompleteTask}
        />
      )}
    </div>
  )
}
