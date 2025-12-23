"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { TaskTable } from "@/components/task-table"
import { AddTaskDialog } from "@/components/add-task-dialog"
import { useAuth } from "@/lib/auth-context"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

export function EmployeeReportView() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const { user } = useAuth()
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("all")
  const [employees, setEmployees] = useState<any[]>([])

  useEffect(() => {
    if (user?.role === "admin" || user?.role === "hr") {
      fetchEmployees()
    }
  }, [user])

  const fetchEmployees = async () => {
    const response = await fetch("/api/users/approved")
    const data = await response.json()
    setEmployees(data.users || [])
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Employee Reports</h1>
          <p className="text-muted-foreground mt-1">
            {user?.role === "admin" || user?.role === "hr"
              ? "View and manage all employee task records"
              : "View and manage your task records"}
          </p>
        </div>
        {(user?.role === "staff" || user?.role === "part-time") && (
          <Button onClick={() => setIsAddDialogOpen(true)} size="lg">
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
        )}
      </div>

      {(user?.role === "admin" || user?.role === "hr") && (
        <Card>
          <CardHeader>
            <CardTitle>Filter by Employee</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Select Employee</Label>
              <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                <SelectTrigger className="w-full max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {employees.map((employee) => (
                    <SelectItem key={employee.id} value={employee.id}>
                      {employee.name} ({employee.username})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {user?.role === "admin" || user?.role === "hr" ? "Employee Task Records" : "Task Records"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TaskTable selectedEmployeeId={selectedEmployeeId} />
        </CardContent>
      </Card>

      <AddTaskDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
    </div>
  )
}
