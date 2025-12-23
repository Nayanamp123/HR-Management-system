"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { TaskTable } from "@/components/task-table"
import { AddTaskDialog } from "@/components/add-task-dialog"
import { useAuth } from "@/lib/auth-context"
import { LoginForm } from "@/components/login-form"

export function TaskManagement() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const { user } = useAuth()

  if (!user) {
    return <LoginForm />
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Task Management</h1>
          <p className="text-muted-foreground mt-1">Track and manage your daily tasks efficiently</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} size="lg">
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </div>

      {/* Task Table */}
      <Card>
        <CardHeader>
          <CardTitle>Your Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <TaskTable />
        </CardContent>
      </Card>

      {/* Add Task Dialog */}
      <AddTaskDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
    </div>
  )
}
