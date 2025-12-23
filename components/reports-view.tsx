"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTasks } from "@/lib/task-context"
import { useAuth } from "@/lib/auth-context"
import { LoginForm } from "@/components/login-form"
import { ClipboardList, Clock, CheckCircle2, AlertCircle } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export function ReportsView() {
  const { tasks } = useTasks()
  const { user } = useAuth()

  if (!user) {
    return <LoginForm />
  }

  // Calculate statistics
  const totalTasks = tasks.length
  const completedTasks = tasks.filter((t) => t.status === "completed").length
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress").length
  const pendingTasks = tasks.filter((t) => t.status === "pending").length

  // Calculate total hours worked
  const totalMinutes = tasks.reduce((acc, task) => {
    if (task.totalHours) {
      const match = task.totalHours.match(/(\d+)h\s*(\d+)m/)
      if (match) {
        return acc + Number.parseInt(match[1]) * 60 + Number.parseInt(match[2])
      }
    }
    return acc
  }, 0)
  const totalHours = Math.floor(totalMinutes / 60)
  const remainingMinutes = totalMinutes % 60

  const tasksByEmployee = tasks.reduce(
    (acc, task) => {
      const employee = task.username || "Unassigned"
      if (!acc[employee]) {
        acc[employee] = {
          employee,
          totalTasks: 0,
          completed: 0,
          inProgress: 0,
          pending: 0,
          totalMinutes: 0,
        }
      }
      acc[employee].totalTasks++
      if (task.status === "completed") acc[employee].completed++
      if (task.status === "in-progress") acc[employee].inProgress++
      if (task.status === "pending") acc[employee].pending++

      // Calculate hours
      if (task.totalHours) {
        const match = task.totalHours.match(/(\d+)h\s*(\d+)m/)
        if (match) {
          acc[employee].totalMinutes += Number.parseInt(match[1]) * 60 + Number.parseInt(match[2])
        }
      }
      return acc
    },
    {} as Record<string, any>,
  )

  const employeeData = Object.values(tasksByEmployee)

  const tasksByDate = tasks.reduce(
    (acc, task) => {
      const date = task.date
      if (!acc[date]) {
        acc[date] = {
          date,
          totalTasks: 0,
          completed: 0,
          inProgress: 0,
          pending: 0,
          totalMinutes: 0,
        }
      }
      acc[date].totalTasks++
      if (task.status === "completed") acc[date].completed++
      if (task.status === "in-progress") acc[date].inProgress++
      if (task.status === "pending") acc[date].pending++

      // Calculate hours
      if (task.totalHours) {
        const match = task.totalHours.match(/(\d+)h\s*(\d+)m/)
        if (match) {
          acc[date].totalMinutes += Number.parseInt(match[1]) * 60 + Number.parseInt(match[2])
        }
      }
      return acc
    },
    {} as Record<string, any>,
  )

  const dailyData = Object.values(tasksByDate).sort(
    (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  const formatMinutesToHours = (minutes: number) => {
    const hrs = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hrs}h ${mins}m`
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
        <p className="text-muted-foreground mt-1">Comprehensive task performance reports</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <ClipboardList className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTasks}</div>
            <p className="text-xs text-muted-foreground mt-1">All recorded tasks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}% completion rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <AlertCircle className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{inProgressTasks}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalHours}h {remainingMinutes}m
            </div>
            <p className="text-xs text-muted-foreground mt-1">Time invested</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Employee Performance Report</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead className="text-center">Total Tasks</TableHead>
                <TableHead className="text-center">Completed</TableHead>
                <TableHead className="text-center">In Progress</TableHead>
                <TableHead className="text-center">Pending</TableHead>
                <TableHead className="text-center">Total Hours</TableHead>
                <TableHead className="text-center">Completion Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employeeData.length > 0 ? (
                employeeData.map((emp: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{emp.employee}</TableCell>
                    <TableCell className="text-center">{emp.totalTasks}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {emp.completed}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {emp.inProgress}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                        {emp.pending}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center font-medium">{formatMinutesToHours(emp.totalMinutes)}</TableCell>
                    <TableCell className="text-center">
                      <span className="font-semibold">
                        {emp.totalTasks > 0 ? Math.round((emp.completed / emp.totalTasks) * 100) : 0}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground h-24">
                    No employee data available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daily Task Report</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead className="text-center">Total Tasks</TableHead>
                <TableHead className="text-center">Completed</TableHead>
                <TableHead className="text-center">In Progress</TableHead>
                <TableHead className="text-center">Pending</TableHead>
                <TableHead className="text-center">Total Hours</TableHead>
                <TableHead className="text-center">Completion Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dailyData.length > 0 ? (
                dailyData.map((day: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{day.date}</TableCell>
                    <TableCell className="text-center">{day.totalTasks}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {day.completed}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {day.inProgress}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                        {day.pending}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center font-medium">{formatMinutesToHours(day.totalMinutes)}</TableCell>
                    <TableCell className="text-center">
                      <span className="font-semibold">
                        {day.totalTasks > 0 ? Math.round((day.completed / day.totalTasks) * 100) : 0}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground h-24">
                    No daily data available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Tasks Detailed Report</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Task Description</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>End Time</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Total Hours</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.length > 0 ? (
                tasks
                  .slice()
                  .reverse()
                  .map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="font-medium">{task.date}</TableCell>
                      <TableCell>{task.description}</TableCell>
                      <TableCell>{task.startTime}</TableCell>
                      <TableCell>{task.endTime || "-"}</TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            task.status === "completed"
                              ? "default"
                              : task.status === "in-progress"
                                ? "secondary"
                                : "outline"
                          }
                          className={
                            task.status === "completed"
                              ? "bg-green-600"
                              : task.status === "in-progress"
                                ? "bg-blue-600"
                                : "bg-amber-500"
                          }
                        >
                          {task.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center font-medium">{task.totalHours || "-"}</TableCell>
                    </TableRow>
                  ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground h-24">
                    No tasks available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
